import { useState, useEffect } from 'react';
import { Unit, ClothingType, ROL, User, ROLStatus, ROLStatusChange, PackageType, Location, AutoROLConfig } from '@/types';

export const useData = () => {
  const [units, setUnits] = useState<Unit[]>([]);
  const [clothingTypes, setClothingTypes] = useState<ClothingType[]>([]);
  const [packageTypes, setPackageTypes] = useState<PackageType[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [autoROLConfigs, setAutoROLConfigs] = useState<AutoROLConfig[]>([]);
  const [rols, setRols] = useState<ROL[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    // Locations and Units migration
    let currentLocations: Location[] = JSON.parse(localStorage.getItem('rol_locations') || '[]');
    let currentUnits: Unit[] = JSON.parse(localStorage.getItem('rol_units') || '[]');

    if (currentLocations.length === 0) {
      const manaus: Location = { id: 'manaus-id', name: 'Manaus', createdAt: new Date() };
      currentLocations = [manaus];
      localStorage.setItem('rol_locations', JSON.stringify(currentLocations));

      // Migrate existing units to Manaus
      currentUnits = currentUnits.map(u => ({ ...u, locationId: u.locationId || 'manaus-id' }));
      localStorage.setItem('rol_units', JSON.stringify(currentUnits));
    }

    if (!localStorage.getItem('rol_auto_configs')) {
      localStorage.setItem('rol_auto_configs', JSON.stringify([]));
    }

    setUnits(currentUnits);
    setClothingTypes(JSON.parse(localStorage.getItem('rol_clothing_types') || '[]'));
    setPackageTypes(JSON.parse(localStorage.getItem('rol_package_types') || '[]'));
    setLocations(currentLocations);
    setAutoROLConfigs(JSON.parse(localStorage.getItem('rol_auto_configs') || '[]'));
    setRols(JSON.parse(localStorage.getItem('rol_rols') || '[]'));
    setUsers(JSON.parse(localStorage.getItem('rol_users') || '[]'));

    // Check for Auto ROL creation
    const configs: AutoROLConfig[] = JSON.parse(localStorage.getItem('rol_auto_configs') || '[]');
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    let createdAny = false;
    let updatedConfigs = [...configs];

    configs.forEach((config, index) => {
      if (!config.isActive) return;

      const [hour, minute] = config.executionTime.split(':').map(Number);
      const scheduledTime = new Date();
      scheduledTime.setHours(hour, minute, 0, 0);

      const lastExecDate = config.lastExecution ? new Date(config.lastExecution).toISOString().split('T')[0] : '';

      const isCorrectDay = config.frequency === 'daily' || (config.daysOfWeek && config.daysOfWeek.includes(now.getDay()));

      if (now >= scheduledTime && lastExecDate !== todayStr && isCorrectDay) {
        // Create ROL
        const existingRols: ROL[] = JSON.parse(localStorage.getItem('rol_rols') || '[]');
        const nextNumber = (existingRols.length + 1).toString().padStart(6, '0');
        const newROL: ROL = {
          id: Date.now().toString() + index,
          number: nextNumber,
          date: new Date(),
          unitId: config.unitId,
          sector: config.sector,
          packages: [],
          items: [],
          weighingTime: new Date(),
          userId: 'system',
          userName: 'Sistema (Automático)',
          status: config.sector === 'Área Limpa' ? 'expedido' : 'precisa_ser_coletado',
          statusHistory: [{
            status: config.sector === 'Área Limpa' ? 'expedido' : 'precisa_ser_coletado',
            changedBy: 'system',
            changedByName: 'Sistema (Automático)',
            changedAt: new Date(),
          }],
          createdAt: new Date()
        };

        const allRols = [...existingRols, newROL];
        localStorage.setItem('rol_rols', JSON.stringify(allRols));

        updatedConfigs[index] = { ...config, lastExecution: new Date() };
        createdAny = true;
      }
    });

    if (createdAny) {
      localStorage.setItem('rol_auto_configs', JSON.stringify(updatedConfigs));
      setAutoROLConfigs(updatedConfigs);
      setRols(JSON.parse(localStorage.getItem('rol_rols') || '[]'));
    }
  }, []);

  const addUnit = (unit: Omit<Unit, 'id' | 'createdAt'>) => {
    const newUnit: Unit = { ...unit, id: Date.now().toString(), createdAt: new Date() };
    const updatedUnits = [...units, newUnit];
    setUnits(updatedUnits);
    localStorage.setItem('rol_units', JSON.stringify(updatedUnits));
  };

  const addLocation = (location: Omit<Location, 'id' | 'createdAt'>) => {
    const newLocation: Location = { ...location, id: Date.now().toString(), createdAt: new Date() };
    const updatedLocations = [...locations, newLocation];
    setLocations(updatedLocations);
    localStorage.setItem('rol_locations', JSON.stringify(updatedLocations));
  };

  const addAutoROLConfig = (config: Omit<AutoROLConfig, 'id' | 'createdAt'>) => {
    const newConfig: AutoROLConfig = { ...config, id: Date.now().toString(), createdAt: new Date(), isActive: true };
    const updatedConfigs = [...autoROLConfigs, newConfig];
    setAutoROLConfigs(updatedConfigs);
    localStorage.setItem('rol_auto_configs', JSON.stringify(updatedConfigs));
  };

  const addClothingType = (clothingType: Omit<ClothingType, 'id' | 'createdAt'>) => {
    const newClothingType: ClothingType = { ...clothingType, id: Date.now().toString(), createdAt: new Date() };
    const updatedTypes = [...clothingTypes, newClothingType];
    setClothingTypes(updatedTypes);
    localStorage.setItem('rol_clothing_types', JSON.stringify(updatedTypes));
  };

  const addPackageType = (packageType: Omit<PackageType, 'id' | 'createdAt'>) => {
    const newPackageType: PackageType = { ...packageType, id: Date.now().toString(), createdAt: new Date() };
    const updatedTypes = [...packageTypes, newPackageType];
    setPackageTypes(updatedTypes);
    localStorage.setItem('rol_package_types', JSON.stringify(updatedTypes));
  };

  const addUser = (user: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = { ...user, id: Date.now().toString(), createdAt: new Date() };
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('rol_users', JSON.stringify(updatedUsers));
  };

  const addROL = (rol: Omit<ROL, 'id' | 'createdAt' | 'number'>) => {
    const existingRols: ROL[] = JSON.parse(localStorage.getItem('rol_rols') || '[]');
    const nextNumber = (existingRols.length + 1).toString().padStart(6, '0');
    const newROL: ROL = { ...rol, id: Date.now().toString(), number: nextNumber, createdAt: new Date() };
    const updatedRols = [...rols, newROL];
    setRols(updatedRols);
    localStorage.setItem('rol_rols', JSON.stringify(updatedRols));
    return newROL;
  };

  const updateROLStatus = (
    rolId: string,
    status: ROLStatus,
    changedBy?: string,
    changedByName?: string,
    signatures?: { clientSignature?: string; laundrySignature?: string; driverSignature?: string }
  ) => {
    const statusChange: ROLStatusChange = {
      status,
      changedBy: changedBy || '',
      changedByName: changedByName || '',
      changedAt: new Date(),
    };
    const updatedRols = rols.map(rol => rol.id === rolId ? {
      ...rol,
      status,
      statusHistory: [...(rol.statusHistory || []), statusChange],
      ...(signatures?.clientSignature ? { clientSignature: signatures.clientSignature } : {}),
      ...(signatures?.laundrySignature ? { laundrySignature: signatures.laundrySignature } : {}),
      ...(signatures?.driverSignature ? { driverSignature: signatures.driverSignature } : {}),
    } : rol);
    setRols(updatedRols);
    localStorage.setItem('rol_rols', JSON.stringify(updatedRols));
  };

  const updateUser = (id: string, userData: Partial<Omit<User, 'id' | 'createdAt'>>) => {
    const updatedUsers = users.map(user => user.id === id ? { ...user, ...userData } : user);
    setUsers(updatedUsers);
    localStorage.setItem('rol_users', JSON.stringify(updatedUsers));
  };

  const updateUnit = (id: string, unitData: Partial<Omit<Unit, 'id' | 'createdAt'>>) => {
    const updatedUnits = units.map(unit => unit.id === id ? { ...unit, ...unitData } : unit);
    setUnits(updatedUnits);
    localStorage.setItem('rol_units', JSON.stringify(updatedUnits));
  };

  const updateLocation = (id: string, locationData: Partial<Omit<Location, 'id' | 'createdAt'>>) => {
    const updatedLocations = locations.map(loc => loc.id === id ? { ...loc, ...locationData } : loc);
    setLocations(updatedLocations);
    localStorage.setItem('rol_locations', JSON.stringify(updatedLocations));
  };

  const updateAutoROLConfig = (id: string, configData: Partial<Omit<AutoROLConfig, 'id' | 'createdAt'>>) => {
    const updatedConfigs = autoROLConfigs.map(config => config.id === id ? { ...config, ...configData } : config);
    setAutoROLConfigs(updatedConfigs);
    localStorage.setItem('rol_auto_configs', JSON.stringify(updatedConfigs));
  };

  const updateClothingType = (id: string, clothingTypeData: Partial<Omit<ClothingType, 'id' | 'createdAt'>>) => {
    const updatedTypes = clothingTypes.map(type => type.id === id ? { ...type, ...clothingTypeData } : type);
    setClothingTypes(updatedTypes);
    localStorage.setItem('rol_clothing_types', JSON.stringify(updatedTypes));
  };

  const updatePackageType = (id: string, packageTypeData: Partial<Omit<PackageType, 'id' | 'createdAt'>>) => {
    const updatedTypes = packageTypes.map(type => type.id === id ? { ...type, ...packageTypeData } : type);
    setPackageTypes(updatedTypes);
    localStorage.setItem('rol_package_types', JSON.stringify(updatedTypes));
  };

  const deleteUser = (id: string) => {
    const updatedUsers = users.filter(user => user.id !== id);
    setUsers(updatedUsers);
    localStorage.setItem('rol_users', JSON.stringify(updatedUsers));
  };

  const deleteUnit = (id: string) => {
    const updatedUnits = units.filter(unit => unit.id !== id);
    setUnits(updatedUnits);
    localStorage.setItem('rol_units', JSON.stringify(updatedUnits));
  };

  const deleteLocation = (id: string) => {
    const updatedLocations = locations.filter(loc => loc.id !== id);
    setLocations(updatedLocations);
    localStorage.setItem('rol_locations', JSON.stringify(updatedLocations));
  };

  const deleteAutoROLConfig = (id: string) => {
    const updatedConfigs = autoROLConfigs.filter(config => config.id !== id);
    setAutoROLConfigs(updatedConfigs);
    localStorage.setItem('rol_auto_configs', JSON.stringify(updatedConfigs));
  };

  const deleteClothingType = (id: string) => {
    const updatedTypes = clothingTypes.filter(type => type.id !== id);
    setClothingTypes(updatedTypes);
    localStorage.setItem('rol_clothing_types', JSON.stringify(updatedTypes));
  };

  const deletePackageType = (id: string) => {
    const updatedTypes = packageTypes.filter(type => type.id !== id);
    setPackageTypes(updatedTypes);
    localStorage.setItem('rol_package_types', JSON.stringify(updatedTypes));
  };

  const deleteAllRols = () => {
    setRols([]);
    localStorage.setItem('rol_rols', JSON.stringify([]));
  };

  return {
    units, clothingTypes, packageTypes, locations, autoROLConfigs, rols, users,
    addUnit, addClothingType, addPackageType, addLocation, addAutoROLConfig, addUser, addROL,
    updateROLStatus,
    updateUser, updateUnit, updateClothingType, updatePackageType, updateLocation, updateAutoROLConfig,
    deleteUser, deleteUnit, deleteClothingType, deletePackageType, deleteLocation, deleteAutoROLConfig,
    deleteAllRols,
  };
};

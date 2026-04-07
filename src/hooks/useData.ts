import { useState, useEffect } from 'react';
import { Unit, ClothingType, ROL, User, ROLStatus, ROLStatusChange, PackageType, Location, AutoROLConfig, Sector, Role } from '@/types';

export const useData = () => {
  const [units, setUnits] = useState<Unit[]>([]);
  const [clothingTypes, setClothingTypes] = useState<ClothingType[]>([]);
  const [packageTypes, setPackageTypes] = useState<PackageType[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [autoROLConfigs, setAutoROLConfigs] = useState<AutoROLConfig[]>([]);
  const [rols, setRols] = useState<ROL[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);

  useEffect(() => {
    // Locations and Units migration
    let currentLocations: Location[] = JSON.parse(localStorage.getItem('rol_locations') || '[]');
    let currentUnits: Unit[] = JSON.parse(localStorage.getItem('rol_units') || '[]');

    if (currentLocations.length === 0) {
      const manaus: Location = { id: 'manaus-id', name: 'Manaus', createdAt: new Date() };
      const boavista: Location = { id: 'boavista-id', name: 'Boa Vista', createdAt: new Date() };
      const palmas: Location = { id: 'palmas-id', name: 'Palmas', createdAt: new Date() };
      const timon: Location = { id: 'timon-id', name: 'Timon', createdAt: new Date() };
      const joaopessoa: Location = { id: 'joaopessoa-id', name: 'João Pessoa', createdAt: new Date() };
      currentLocations = [manaus, boavista, palmas, timon, joaopessoa];
      localStorage.setItem('rol_locations', JSON.stringify(currentLocations));

      // Migrate existing units to Manaus and add PLANTA category
      currentUnits = currentUnits.map(u => ({
        ...u,
        locationId: u.locationId || 'manaus-id',
        category: u.category || 'PLANTA'
      }));
      localStorage.setItem('rol_units', JSON.stringify(currentUnits));
    } else {
      // Even if location exists, ensure all units have a category (migration for existing units)
      const migratedUnits = currentUnits.map(u => ({
        ...u,
        category: u.category || 'PLANTA'
      }));
      if (JSON.stringify(migratedUnits) !== JSON.stringify(currentUnits)) {
        currentUnits = migratedUnits;
        localStorage.setItem('rol_units', JSON.stringify(currentUnits));
      }
    }

    // Sectors Migration
    let currentSectors: Sector[] = JSON.parse(localStorage.getItem('rol_sectors') || '[]');
    let currentRols: ROL[] = JSON.parse(localStorage.getItem('rol_rols') || '[]');
    let currentAutoConfigs: AutoROLConfig[] = JSON.parse(localStorage.getItem('rol_auto_configs') || '[]');

    if (currentSectors.length === 0) {
      const suja: Sector = { id: 'suja-id', name: 'Coleta', createdAt: new Date() };
      const limpa: Sector = { id: 'limpa-id', name: 'Expedição', createdAt: new Date() };
      currentSectors = [suja, limpa];
      localStorage.setItem('rol_sectors', JSON.stringify(currentSectors));

      // Migrate existing ROLs and Configs to use IDs
      currentRols = currentRols.map((rol) => {
        const anyRol = rol as ROL & { sector?: string };
        if (anyRol.sector === 'Área Suja' || anyRol.sector === 'Coleta') return { ...rol, sectorId: 'suja-id' };
        if (anyRol.sector === 'Área Limpa' || anyRol.sector === 'Expedição') return { ...rol, sectorId: 'limpa-id' };
        return { ...rol, sectorId: anyRol.sectorId || 'suja-id' };
      });
      localStorage.setItem('rol_rols', JSON.stringify(currentRols));

      currentAutoConfigs = currentAutoConfigs.map((config) => {
        const anyConfig = config as AutoROLConfig & { sector?: string };
        if (anyConfig.sector === 'Área Suja' || anyConfig.sector === 'Coleta') return { ...config, sectorId: 'suja-id' };
        if (anyConfig.sector === 'Área Limpa' || anyConfig.sector === 'Expedição') return { ...config, sectorId: 'limpa-id' };
        return { ...config, sectorId: anyConfig.sectorId || 'suja-id' };
      });
      localStorage.setItem('rol_auto_configs', JSON.stringify(currentAutoConfigs));

      // Migrate existing Users to use IDs
      let currentUsersInMigration: User[] = JSON.parse(localStorage.getItem('rol_users') || '[]');
      currentUsersInMigration = currentUsersInMigration.map((user) => {
        const anyUser = user as User & { sector?: string };
        const { sector: _, ...userWithoutSector } = anyUser;
        const mappedUser = { ...userWithoutSector } as User;
        if (anyUser.sector === 'Área Suja' || anyUser.sector === 'Coleta') mappedUser.sectorId = 'suja-id';
        else if (anyUser.sector === 'Área Limpa' || anyUser.sector === 'Expedição') mappedUser.sectorId = 'limpa-id';
        else mappedUser.sectorId = anyUser.sectorId || 'suja-id';
        return mappedUser;
      });
      localStorage.setItem('rol_users', JSON.stringify(currentUsersInMigration));
    }

    // LocationId migration for all existing users (force manaus-id if missing)
    let currentUsersForLocation: User[] = JSON.parse(localStorage.getItem('rol_users') || '[]');
    let usersUpdatedLocation = false;
    currentUsersForLocation = currentUsersForLocation.map(user => {
      if (!user.locationId) {
        usersUpdatedLocation = true;
        return { ...user, locationId: 'manaus-id' };
      }
      return user;
    });
    if (usersUpdatedLocation) {
      localStorage.setItem('rol_users', JSON.stringify(currentUsersForLocation));
    }

    if (!localStorage.getItem('rol_auto_configs')) {
      localStorage.setItem('rol_auto_configs', JSON.stringify([]));
    }

    // Package Types Migration/Seeding
    let currentPackageTypes: PackageType[] = JSON.parse(localStorage.getItem('rol_package_types') || '[]');
    if (currentPackageTypes.length === 0) {
      const gaiola: PackageType = { id: 'gaiola-id', name: 'Gaiola', createdAt: new Date() };
      const saco: PackageType = { id: 'saco-id', name: 'Saco', createdAt: new Date() };
      currentPackageTypes = [gaiola, saco];
      localStorage.setItem('rol_package_types', JSON.stringify(currentPackageTypes));
    }

    // Roles Migration/Seeding
    let currentRoles: Role[] = JSON.parse(localStorage.getItem('rol_roles') || '[]');
    if (currentRoles.length === 0) {
      const admin: Role = { id: 'admin', name: 'Administrador', description: 'Acesso total ao sistema', createdAt: new Date() };
      const supervisor: Role = { id: 'supervisor', name: 'Supervisor', description: 'Gestão de unidades e relatórios', createdAt: new Date() };
      const motorista: Role = { id: 'motorista', name: 'Motorista', description: 'Realiza coletas e entregas', createdAt: new Date() };
      const cliente: Role = { id: 'cliente', name: 'Cliente', description: 'Visualiza manifestos e solicita coletas', createdAt: new Date() };
      const user: Role = { id: 'user', name: 'Usuário', description: 'Operador de lavanderia', createdAt: new Date() };
      currentRoles = [admin, supervisor, motorista, cliente, user];
      localStorage.setItem('rol_roles', JSON.stringify(currentRoles));
    }

    setUnits(currentUnits);
    setClothingTypes(JSON.parse(localStorage.getItem('rol_clothing_types') || '[]'));
    setPackageTypes(currentPackageTypes);
    setLocations(currentLocations);
    setSectors(currentSectors);
    setAutoROLConfigs(currentAutoConfigs);
    setRols(currentRols);
    setUsers(JSON.parse(localStorage.getItem('rol_users') || '[]'));
    setRoles(currentRoles);

    // Check for Auto ROL creation
    const configs: AutoROLConfig[] = JSON.parse(localStorage.getItem('rol_auto_configs') || '[]');
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    let createdAny = false;
    const updatedConfigs = [...configs];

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
          sectorId: config.sectorId,
          packages: [],
          items: [],
          weighingTime: new Date(),
          userId: 'system',
          userName: 'Sistema (Automático)',
          status: 'em_aberto', // Auto-created ROLs now start as 'em_aberto'
          statusHistory: [{
            status: 'em_aberto',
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
    const newLoc: Location = { ...location, id: Date.now().toString(), createdAt: new Date() };
    const updated = [...locations, newLoc];
    setLocations(updated);
    localStorage.setItem('rol_locations', JSON.stringify(updated));
  };

  const addSector = (sector: Omit<Sector, 'id' | 'createdAt'>) => {
    const newSector: Sector = { ...sector, id: Date.now().toString(), createdAt: new Date() };
    const updated = [...sectors, newSector];
    setSectors(updated);
    localStorage.setItem('rol_sectors', JSON.stringify(updated));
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

  const addRole = (role: Omit<Role, 'id' | 'createdAt'>) => {
    const newRole: Role = { ...role, id: role.name.toLowerCase().replace(/\s+/g, '-'), createdAt: new Date() };
    const updated = [...roles, newRole];
    setRoles(updated);
    localStorage.setItem('rol_roles', JSON.stringify(updated));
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

  const updateROL = (id: string, rolData: Partial<Omit<ROL, 'id' | 'createdAt' | 'number'>>) => {
    const updatedRols = rols.map(rol => rol.id === id ? { ...rol, ...rolData } : rol);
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
    const updated = locations.map(loc => loc.id === id ? { ...loc, ...locationData } : loc);
    setLocations(updated);
    localStorage.setItem('rol_locations', JSON.stringify(updated));
  };

  const updateSector = (id: string, sectorData: Partial<Omit<Sector, 'id' | 'createdAt'>>) => {
    const updated = sectors.map(sec => sec.id === id ? { ...sec, ...sectorData } : sec);
    setSectors(updated);
    localStorage.setItem('rol_sectors', JSON.stringify(updated));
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

  const updateRole = (id: string, roleData: Partial<Omit<Role, 'id' | 'createdAt'>>) => {
    const updated = roles.map(role => role.id === id ? { ...role, ...roleData } : role);
    setRoles(updated);
    localStorage.setItem('rol_roles', JSON.stringify(updated));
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

  const deleteSector = (id: string) => {
    const updated = sectors.filter(sec => sec.id !== id);
    setSectors(updated);
    localStorage.setItem('rol_sectors', JSON.stringify(updated));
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

  const deleteRole = (id: string) => {
    const updated = roles.filter(role => role.id !== id);
    setRoles(updated);
    localStorage.setItem('rol_roles', JSON.stringify(updated));
  };

  const deleteAllRols = () => {
    setRols([]);
    localStorage.setItem('rol_rols', JSON.stringify([]));
  };

  const deleteROL = (id: string) => {
    const updatedRols = rols.filter(rol => rol.id !== id);
    setRols(updatedRols);
    localStorage.setItem('rol_rols', JSON.stringify(updatedRols));
  };

  return {
    units, clothingTypes, packageTypes, locations, sectors, autoROLConfigs, rols, users, roles,
    addUnit, addClothingType, addPackageType, addLocation, addSector, addAutoROLConfig, addUser, addROL, addRole,
    updateROLStatus, updateROL,
    updateUser, updateUnit, updateClothingType, updatePackageType, updateLocation, updateSector, updateAutoROLConfig, updateRole,
    deleteUser, deleteUnit, deleteClothingType, deletePackageType, deleteLocation, deleteSector, deleteAutoROLConfig, deleteRole, deleteROL,
    deleteAllRols,
  };
};

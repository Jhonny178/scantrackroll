import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/hooks/useData";
import { FileText, Users, Building, ShirtIcon, TrendingUp, Clock, Package, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

interface DashboardProps {
  onEditDraft?: (id: string) => void;
}

export const Dashboard = ({ onEditDraft }: DashboardProps) => {
  const { user, activeFilterLocationId } = useAuth();
  const { units: allUnits, clothingTypes, rols: allRols, users: allUsers, deleteAllRols, deleteROL } = useData();
  const { toast } = useToast();

  let units = allUnits;
  let rols = allRols;
  let users = allUsers;

  // Prioritize restrictions by role
  if (user?.role === 'supervisor') {
    // Supervisor sees only their location
    units = allUnits.filter(u => u.locationId === user.locationId);
  } else if (user?.role === 'cliente') {
    // Cliente sees only their unit
    units = allUnits.filter(u => u.id === user.unitId);
  }

  // Apply location filter if active (for Admin or to sub-filter within location)
  if (activeFilterLocationId && activeFilterLocationId !== 'all') {
    units = units.filter(u => u.locationId === activeFilterLocationId);
  }

  // Synchronize rols and users with the filtered units
  const filteredUnitIds = units.map(u => u.id);
  rols = allRols.filter(rol => filteredUnitIds.includes(rol.unitId));
  users = allUsers.filter(u => filteredUnitIds.includes(u.unitId));

  const todayRols = rols.filter(rol => {
    const today = new Date().toDateString();
    return new Date(rol.date).toDateString() === today;
  });

  const userRols = user?.role === 'user'
    ? rols.filter(rol => rol.userId === user.id)
    : rols;

  const totalWeight = rols.reduce((sum, rol) => sum + rol.items.reduce((itemSum, item) => itemSum + item.weight, 0), 0);

  const drafts = userRols.filter(rol => rol.status === 'em_aberto');

  if (user?.role === 'admin') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Painel Administrativo</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Visão geral e desempenho do sistema ROL</p>
          </div>
          {rols.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-colors gap-2">
                  <span className="material-symbols-outlined text-sm">delete_sweep</span>
                  Limpar Todos os ROLs
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-xl">
                <AlertDialogHeader>
                  <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação excluirá permanentemente todos os ROLs cadastrados no sistema.
                    Esta ação não pode ser desfeita.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-lg">Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      deleteAllRols();
                      toast({ title: "Sucesso", description: "Todos os ROLs foram excluídos." });
                    }}
                    className="rounded-lg bg-red-600 text-white hover:bg-red-700"
                  >
                    Confirmar Exclusão
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        {/* Resumo/Métricas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-5 hover:border-primary/30 transition-colors">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total de Usuários</p>
              <span className="material-symbols-outlined text-primary bg-primary/10 p-1.5 rounded-lg">group</span>
            </div>
            <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-3">{users.length}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Usuários cadastrados</p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-5 hover:border-primary/30 transition-colors">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Unidades</p>
              <span className="material-symbols-outlined text-emerald-600 bg-emerald-600/10 p-1.5 rounded-lg">domain</span>
            </div>
            <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-3">{units.length}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Unidades hospitalares</p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-5 hover:border-primary/30 transition-colors">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Tipos de Roupa</p>
              <span className="material-symbols-outlined text-amber-600 bg-amber-600/10 p-1.5 rounded-lg">checkroom</span>
            </div>
            <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-3">{clothingTypes.length}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Tipos cadastrados</p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-5 hover:border-primary/30 transition-colors">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">ROLs Total</p>
              <span className="material-symbols-outlined text-indigo-600 bg-indigo-600/10 p-1.5 rounded-lg">receipt_long</span>
            </div>
            <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-3">{rols.length}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">ROLs processados</p>
          </div>
        </div>

        {/* Charts & Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">ROLs por Unidade</h3>
            </div>
            <div className="p-5 space-y-4">
              {units.map(unit => {
                const unitRols = rols.filter(rol => rol.unitId === unit.id);
                const perc = rols.length > 0 ? (unitRols.length / rols.length) * 100 : 0;
                return (
                  <div key={unit.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{unit.name}</span>
                      <span className="text-sm font-bold text-primary">{unitRols.length}</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${perc}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">Atividade Recente (Hoje)</h3>
            </div>
            <div className="p-8 flex flex-col items-center justify-center text-center">
              <div className="h-16 w-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-3xl">today</span>
              </div>
              <div className="text-4xl font-black text-slate-900 dark:text-white mb-2">{todayRols.length}</div>
              <p className="text-slate-500 dark:text-slate-400">ROLs processados hoje</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Meu Painel</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Bem-vindo, <span className="font-semibold text-slate-700 dark:text-slate-300">{user?.name}</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-5 hover:border-primary/30 transition-colors">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Meus ROLs</p>
            <span className="material-symbols-outlined text-primary bg-primary/10 p-1.5 rounded-lg">description</span>
          </div>
          <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-3">{userRols.length}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">ROLs criados por você</p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-5 hover:border-primary/30 transition-colors">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Hoje</p>
            <span className="material-symbols-outlined text-emerald-600 bg-emerald-600/10 p-1.5 rounded-lg">today</span>
          </div>
          <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-3">{todayRols.filter(rol => rol.userId === user?.id).length}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">ROLs criados hoje</p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-5 hover:border-primary/30 transition-colors">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Peso Total</p>
            <span className="material-symbols-outlined text-indigo-600 bg-indigo-600/10 p-1.5 rounded-lg">weight</span>
          </div>
          <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-3">{totalWeight.toFixed(1)} kg</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Peso total processado</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden mt-6">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <span className="material-symbols-outlined text-slate-400">person</span>
          <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">Meu Perfil</h3>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Setor</p>
            <div className={`mt-2 py-1.5 px-3 rounded-md text-sm font-bold inline-flex items-center gap-2 ${user?.sectorId === 'limpa-id'
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
              : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
              }`}>
              <span className="material-symbols-outlined text-sm">
                {user?.sectorId === 'limpa-id' ? 'local_shipping' : 'rv_hookup'}
              </span>
              {user?.sectorId === 'limpa-id' ? 'Expedição' : 'Coleta'}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Unidade</p>
            <p className="mt-2 text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-400">domain</span>
              {units.find(u => u.id === user?.unitId)?.name || 'Não informada'}
            </p>
          </div>
        </div>
      </div>

      {drafts.length > 0 && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 shadow-sm overflow-hidden mt-6">
          <div className="p-5 border-b border-amber-100 dark:border-amber-800/30 flex items-center gap-3">
            <span className="material-symbols-outlined text-amber-600">edit_note</span>
            <h3 className="text-lg font-bold tracking-tight text-amber-900 dark:text-amber-100">Rascunhos Pendentes</h3>
          </div>
          <div className="p-5 flex flex-col gap-3">
            {drafts.map(draft => (
              <div key={draft.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-lg border border-amber-100 dark:border-amber-800 shadow-sm">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200">ROL #{draft.number}</h4>
                  <p className="text-sm text-slate-500 mt-1">Iniciado em {new Date(draft.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2 mt-3 sm:mt-0">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 h-10 w-10 shrink-0"
                        title="Descartar rascunho"
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Excluir Rascunho?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza de que deseja descartar este rascunho (ROL #{draft.number})? Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-lg">Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => {
                            deleteROL(draft.id);
                            toast({ title: "Descartado", description: "O rascunho foi excluído com sucesso." });
                          }}
                          className="rounded-lg bg-red-600 text-white hover:bg-red-700"
                        >
                          Sim, descartar
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  
                  <Button 
                    onClick={() => onEditDraft?.(draft.id)}
                    variant="outline" 
                    className="bg-amber-100 hover:bg-amber-200 text-amber-800 border-amber-200"
                  >
                    <span className="material-symbols-outlined text-sm mr-2">edit</span>
                    Continuar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
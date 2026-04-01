import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut, Building2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/hooks/useData";

export const Header = () => {
  const { user, logout, activeFilterLocationId, setActiveFilterLocationId } = useAuth();
  const { locations } = useData();

  if (!user) return null;

  return (
    <header className="h-16 border-b border-border bg-card px-6 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center space-x-2">
        <Building2 className="h-6 w-6 text-primary" />
        <span className="font-bold text-xl text-primary">ROL Manager</span>
      </div>

      <div className="flex items-center space-x-4">
        {(user.role === 'admin' || user.role === 'supervisor') && (
          <Select value={activeFilterLocationId} onValueChange={(val) => setActiveFilterLocationId(val)}>
            <SelectTrigger className="w-[180px] h-9">
              <SelectValue placeholder="Todas as Localidades" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as Localidades</SelectItem>
              {locations.map(loc => (
                <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center space-x-2">
              <Badge variant="outline" className={user.sectorId === 'limpa-id' ? "text-success border-success" : "text-warning border-warning"}>
                {user.sectorId === 'limpa-id' ? 'Expedição' : 'Coleta'}
              </Badge><span>{user.name}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="flex flex-col items-start">
              <span className="text-xs text-muted-foreground">Logado como</span>
              <span className="text-sm font-medium">{user.email}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-destructive">
              <LogOut className="mr-2 h-4 w-4" />Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

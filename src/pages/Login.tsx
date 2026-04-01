import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const success = await login(email, password);
      if (!success) {
        toast({
          title: "Erro de autenticação",
          description: "Email ou senha incorretos",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Ocorreu um erro durante o login",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[420px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg p-8">

        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white mb-6 shadow-lg shadow-primary/30">
            <span className="material-symbols-outlined text-4xl">local_shipping</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mb-2">Logistics V2</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manifest Workflow & Tracking
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-bold uppercase text-slate-500">Endereço de Email</Label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">mail</span>
              <Input
                id="email"
                type="email"
                placeholder="nome@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-11 bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 focus-visible:ring-primary rounded-xl"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-xs font-bold uppercase text-slate-500">Senha</Label>
              <a href="#" className="text-xs font-bold text-primary hover:text-primary/80 transition-colors">Esqueceu?</a>
            </div>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">lock</span>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 h-11 bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 focus-visible:ring-primary rounded-xl"
                required
              />
            </div>
          </div>

          <Button type="submit" className="w-full h-11 rounded-xl font-bold bg-primary hover:bg-primary/90 shadow-md shadow-primary/20 transition-all mt-2" disabled={isLoading}>
            {isLoading ? "Autenticando..." : "Entrar no Sistema"}
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Contas de Acesso Rápido</p>
          <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 font-mono">
            <div className="flex justify-between items-center"><span className="font-semibold">Admin:</span>     <span>admin@hospital.com</span></div>
            <div className="flex justify-between items-center"><span className="font-semibold">Supervisor:</span><span>supervisor@hospital.com</span></div>
            <div className="flex justify-between items-center"><span className="font-semibold">Motorista:</span> <span>motorista@hospital.com</span></div>
            <div className="flex justify-between items-center"><span className="font-semibold text-emerald-600">Expedição:</span><span>maria@hospital.com</span></div>
            <div className="flex justify-between items-center"><span className="font-semibold text-amber-600">Coleta:</span>   <span>joao@hospital.com</span></div>
            <div className="pt-2 text-center text-[10px] text-slate-400 block w-full border-t border-slate-200 dark:border-slate-700 mt-2">
              Senha (todas): ver arquivos do projeto
            </div>
          </div>
        </div>

      </div>

      <p className="mt-8 text-xs text-slate-400 font-medium">
        &copy; 2026 Logistics V2. Todos os direitos reservados.
      </p>
    </div>
  );
};
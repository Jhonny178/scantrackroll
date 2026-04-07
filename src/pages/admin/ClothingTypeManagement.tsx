import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useData } from "@/hooks/useData";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit2, ChevronRight, ChevronDown, Package } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ClothingType } from '@/types';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check } from "lucide-react";

const CategoryTreeNode = ({ 
  node, 
  clothingTypes, 
  value, 
  onSelect, 
  expanded, 
  toggleExpand,
  level = 0,
  editingType
}: any) => {
  const children = clothingTypes.filter((c: any) => c.parentId === node.id);
  const hasChildren = children.length > 0;
  const isExpanded = expanded[node.id];
  const isSelected = value === node.id;

  // Não mostrar o próprio item que está sendo editado na lista de pais (evitar loop infinito)
  if (node.id === editingType) return null;

  return (
    <div className="flex flex-col">
      <div 
        className={`flex items-center px-2 py-1.5 rounded-md cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${isSelected ? 'bg-primary/10 text-primary' : 'text-slate-600 dark:text-slate-300'}`}
        onClick={() => onSelect(node.id)}
      >
        <button 
          type="button"
          className={`h-5 w-5 flex items-center justify-center rounded hover:bg-slate-200 dark:hover:bg-slate-700 mr-1 ${hasChildren ? '' : 'invisible'}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleExpand(node.id);
          }}
        >
          {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        </button>
        <span className={`text-sm flex-1 ${isSelected ? 'font-bold' : 'font-medium'}`}>{node.name}</span>
        {isSelected && <Check className="h-4 w-4 ml-auto" />}
      </div>
      {hasChildren && isExpanded && (
        <div className="ml-4 pl-2 border-l border-slate-200 dark:border-slate-800 flex flex-col gap-0.5 mt-0.5">
          {children.map((child: any) => (
            <CategoryTreeNode 
              key={child.id}
              node={child}
              clothingTypes={clothingTypes}
              value={value}
              onSelect={onSelect}
              expanded={expanded}
              toggleExpand={toggleExpand}
              level={level + 1}
              editingType={editingType}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const ParentCategoryTreeSelect = ({ clothingTypes, value, onSelect, editingType }: any) => {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  
  const toggleExpand = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const selectedName = value 
    ? clothingTypes.find((t: any) => t.id === value)?.name 
    : "Nenhuma (Categoria Principal)";

  const topLevel = clothingTypes.filter((t: any) => !t.parentId);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-between font-normal bg-white dark:bg-slate-950">
          <span className={value ? "text-foreground" : "text-muted-foreground"}>{selectedName}</span>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-1 max-h-[300px] overflow-y-auto">
        <div 
          className={`flex items-center px-2 py-1.5 rounded-md cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-sm ${!value ? 'bg-primary/10 text-primary font-bold' : 'text-slate-600 dark:text-slate-300 font-medium'}`}
          onClick={() => {
            onSelect(null);
            setOpen(false);
          }}
        >
          <div className="w-5 h-5 mr-1" /> {/* Spacer */}
          <span>Nenhuma (Categoria Principal)</span>
          {!value && <Check className="h-4 w-4 ml-auto" />}
        </div>
        <div className="flex flex-col gap-0.5 mt-1 border-t pt-1 border-slate-100 dark:border-slate-800">
          {topLevel.map((node: any) => (
            <CategoryTreeNode 
              key={node.id}
              node={node}
              clothingTypes={clothingTypes}
              value={value}
              onSelect={(id: string) => {
                onSelect(id);
                setOpen(false);
              }}
              expanded={expanded}
              toggleExpand={toggleExpand}
              editingType={editingType}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};
const ClothingTreeNode = ({ node, clothingTypes, expandedNodes, toggleNode, handleEdit, handleDelete, level = 0 }: any) => {
  const isExpanded = expandedNodes[node.id];
  const childrenNodes = clothingTypes.filter((c: any) => c.parentId === node.id);
  const hasChildren = childrenNodes.length > 0;
  
  const paddingLeft = level === 0 ? 0 : 38 + (level - 1) * 20;
  const isRoot = level === 0;

  return (
    <React.Fragment>
      <TableRow className={`group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b-slate-100 dark:border-b-slate-800 ${!isRoot ? 'bg-slate-50/30 dark:bg-slate-900/30' : ''}`}>
        <TableCell className="font-medium p-0">
          <div className={`flex items-center space-x-2 py-3 px-4`} style={{ paddingLeft: `${paddingLeft + 16}px` }}>
            {!isRoot && (
              <>
                <div className="h-[20px] w-px bg-slate-200 dark:bg-slate-700 -mt-[14px]"></div>
                <div className="w-3 h-px bg-slate-200 dark:bg-slate-700 mr-2 shrink-0"></div>
              </>
            )}
            <button 
              onClick={() => hasChildren && toggleNode(node.id)} 
              className={`p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 transition-colors shrink-0 ${!hasChildren && 'invisible'}`}
            >
              {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
            <span className={`text-[${isRoot ? '15px' : '14px'}] text-slate-700 dark:text-slate-300 ${isRoot ? 'font-bold' : 'font-medium'}`}>{node.name}</span>
            {isRoot && <span className="text-xs text-slate-400 ml-2 font-normal hidden sm:inline-block">({new Date(node.createdAt).toLocaleDateString()})</span>}
          </div>
        </TableCell>
        <TableCell className="text-right py-3 px-4 pr-6">
          <div className="flex items-center justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10" onClick={() => handleEdit(node)}>
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950" onClick={() => handleDelete(node.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </TableCell>
      </TableRow>
      
      {isExpanded && childrenNodes.map((child: any) => (
        <ClothingTreeNode 
          key={child.id}
          node={child}
          clothingTypes={clothingTypes}
          expandedNodes={expandedNodes}
          toggleNode={toggleNode}
          handleEdit={handleEdit}
          handleDelete={handleDelete}
          level={level + 1}
        />
      ))}
    </React.Fragment>
  );
};

export const ClothingTypeManagement = () => {
  const { clothingTypes, addClothingType, updateClothingType, deleteClothingType } = useData();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingType, setEditingType] = useState<string | null>(null);
  const [typeName, setTypeName] = useState('');
  const [parentId, setParentId] = useState<string | null>(null);
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});

  const toggleNode = (id: string) => {
    setExpandedNodes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const topLevelTypes = clothingTypes.filter(t => !t.parentId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!typeName.trim()) {
      toast({
        title: "Erro",
        description: "Nome do tipo de roupa é obrigatório",
        variant: "destructive",
      });
      return;
    }

    if (editingType) {
      updateClothingType(editingType, { name: typeName.trim(), parentId: parentId || null });
      toast({
        title: "Sucesso",
        description: "Tipo de roupa atualizado com sucesso",
      });
    } else {
      addClothingType({ name: typeName.trim(), parentId: parentId || null });
      toast({
        title: "Sucesso",
        description: "Tipo de roupa criado com sucesso",
      });
    }

    resetForm();
  };

  const resetForm = () => {
    setTypeName('');
    setParentId(null);
    setEditingType(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (type: ClothingType) => {
    setTypeName(type.name);
    setParentId(type.parentId || null);
    setEditingType(type.id);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteClothingType(id);
    toast({
      title: "Sucesso",
      description: "Tipo de roupa removido com sucesso",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gerenciar Tipos de Roupa</h1>
          <p className="text-muted-foreground">Administre os tipos de roupas disponíveis</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setTimeout(() => {
              setEditingType(null);
              setTypeName('');
              setParentId(null);
            }, 200); // Limpar apenas apos modal fechar
          }
        }}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingType(null);
              setTypeName('');
              setParentId(null);
            }}>
              <Plus className="mr-2 h-4 w-4" />
              Novo Tipo
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingType ? 'Editar Tipo de Roupa' : 'Criar Novo Tipo de Roupa'}
              </DialogTitle>
              <DialogDescription>
                {editingType ? 'Atualize o nome do tipo de roupa' : 'Digite o nome do novo tipo de roupa'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="typeName">Nome do Tipo</Label>
                <Input
                  id="typeName"
                  value={typeName}
                  onChange={(e) => setTypeName(e.target.value)}
                  placeholder="Ex: Jaleco, Touca, etc."
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parentId">Categoria Pai (Opcionalmente será uma subcategoria)</Label>
                <ParentCategoryTreeSelect 
                  clothingTypes={clothingTypes}
                  value={parentId}
                  onSelect={setParentId}
                  editingType={editingType}
                />
              </div>
              <Button type="submit" className="w-full">
                {editingType ? 'Atualizar Tipo' : 'Criar Tipo'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden animate-in fade-in duration-500">
        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <Package className="h-5 w-5 text-slate-500" />
          <h2 className="font-bold text-slate-700 dark:text-slate-200">Meus Itens Cadastrados</h2>
        </div>
        <Table>
          <TableHeader className="bg-slate-100/50 dark:bg-slate-900">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-bold text-slate-600 dark:text-slate-400 w-full pl-6">Nome do Tipo de Roupa</TableHead>
              <TableHead className="font-bold text-slate-600 dark:text-slate-400 text-right pr-6 w-[150px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {topLevelTypes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={2} className="text-center py-12 text-slate-400 font-medium">Nenhum tipo de roupa cadastrado.</TableCell>
              </TableRow>
            ) : (
              topLevelTypes.map(top => (
                <ClothingTreeNode
                  key={top.id}
                  node={top}
                  clothingTypes={clothingTypes}
                  expandedNodes={expandedNodes}
                  toggleNode={toggleNode}
                  handleEdit={handleEdit}
                  handleDelete={handleDelete}
                  level={0}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
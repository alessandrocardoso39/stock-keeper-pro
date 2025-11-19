import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Package, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import Layout from "@/components/Layout";
import StatsCard from "@/components/StatsCard";

const Index = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockProducts: 0,
    recentEntries: 0,
    recentExits: 0,
  });
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [recentMovements, setRecentMovements] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar autenticação
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      }
    });

    fetchDashboardData();

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchDashboardData = async () => {
    // Buscar produtos
    const { data: products } = await supabase
      .from("products")
      .select("*");

    // Buscar produtos com estoque baixo
    const { data: lowStock } = await supabase
      .from("products")
      .select("*, categories(name)")
      .order("current_quantity");

    // Buscar movimentações recentes
    const { data: movements } = await supabase
      .from("movements")
      .select("*, products(name)")
      .order("created_at", { ascending: false })
      .limit(5);

    // Calcular estatísticas
    const lowStockCount = products?.filter(p => p.current_quantity <= p.min_quantity).length || 0;
    const recentEntries = movements?.filter(m => m.type === "entrada").length || 0;
    const recentExits = movements?.filter(m => m.type === "saida").length || 0;

    setStats({
      totalProducts: products?.length || 0,
      lowStockProducts: lowStockCount,
      recentEntries,
      recentExits,
    });

    setLowStockProducts(lowStock?.filter(p => p.current_quantity <= p.min_quantity) || []);
    setRecentMovements(movements || []);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Visão geral do seu estoque</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total de Produtos"
            value={stats.totalProducts}
            icon={Package}
            description="Produtos cadastrados"
          />
          <StatsCard
            title="Estoque Crítico"
            value={stats.lowStockProducts}
            icon={AlertTriangle}
            description="Abaixo do mínimo"
            variant="warning"
          />
          <StatsCard
            title="Entradas Recentes"
            value={stats.recentEntries}
            icon={TrendingUp}
            description="Últimas 5 movimentações"
            variant="success"
          />
          <StatsCard
            title="Saídas Recentes"
            value={stats.recentExits}
            icon={TrendingDown}
            description="Últimas 5 movimentações"
            variant="default"
          />
        </div>

        {lowStockProducts.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Produtos com Estoque Baixo</h2>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produto</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead className="text-right">Estoque Atual</TableHead>
                    <TableHead className="text-right">Estoque Mínimo</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lowStockProducts.map((product) => (
                    <TableRow key={product.id} className="bg-warning/10">
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.categories?.name}</TableCell>
                      <TableCell className="text-right">{product.current_quantity}</TableCell>
                      <TableCell className="text-right">{product.min_quantity}</TableCell>
                      <TableCell>
                        <Badge variant="destructive">Crítico</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Movimentações Recentes</h2>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data/Hora</TableHead>
                  <TableHead>Produto</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead className="text-right">Quantidade</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentMovements.map((movement) => (
                  <TableRow key={movement.id}>
                    <TableCell>
                      {format(new Date(movement.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </TableCell>
                    <TableCell className="font-medium">{movement.products?.name}</TableCell>
                    <TableCell>
                      <Badge variant={movement.type === "entrada" ? "default" : "destructive"}>
                        {movement.type === "entrada" ? "Entrada" : "Saída"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{movement.quantity}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Index;

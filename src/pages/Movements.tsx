import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import Layout from "@/components/Layout";
import { z } from "zod";

const movementSchema = z.object({
  product_id: z.string().uuid("Produto inválido"),
  type: z.enum(["entrada", "saida"]),
  quantity: z.number().int().positive("Quantidade deve ser maior que zero"),
  observation: z.string().max(500).optional(),
});

const Movements = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    product_id: "",
    type: "entrada" as "entrada" | "saida",
    quantity: 0,
    observation: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("name");

    if (error) {
      toast({
        title: "Erro ao carregar produtos",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setProducts(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const validatedData = movementSchema.parse(formData);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      // Obter produto atual
      const { data: product, error: productError } = await supabase
        .from("products")
        .select("current_quantity")
        .eq("id", validatedData.product_id)
        .single();

      if (productError) throw productError;

      // Calcular nova quantidade
      const newQuantity = validatedData.type === "entrada"
        ? product.current_quantity + validatedData.quantity
        : product.current_quantity - validatedData.quantity;

      if (newQuantity < 0) {
        throw new Error("Quantidade insuficiente em estoque");
      }

      // Inserir movimentação
      const { error: movementError } = await supabase
        .from("movements")
        .insert([{ 
          product_id: validatedData.product_id,
          type: validatedData.type,
          quantity: validatedData.quantity,
          observation: validatedData.observation || null,
          user_id: user.id 
        }]);

      if (movementError) throw movementError;

      // Atualizar quantidade do produto
      const { error: updateError } = await supabase
        .from("products")
        .update({ current_quantity: newQuantity })
        .eq("id", validatedData.product_id);

      if (updateError) throw updateError;

      toast({
        title: "Movimentação registrada com sucesso!",
        description: `${validatedData.type === "entrada" ? "Entrada" : "Saída"} de ${validatedData.quantity} unidades registrada.`,
      });

      setFormData({
        product_id: "",
        type: "entrada",
        quantity: 0,
        observation: "",
      });

      fetchProducts();
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Erro de validação",
          description: error.errors[0].message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Erro ao registrar movimentação",
          description: error.message,
          variant: "destructive",
        });
      }
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Movimentações</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowDownCircle className="h-5 w-5 text-success" />
                Entrada de Estoque
              </CardTitle>
              <CardDescription>
                Registre entradas de produtos no estoque
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input type="hidden" value="entrada" />
                <div className="space-y-2">
                  <Label htmlFor="product-in">Produto</Label>
                  <Select
                    value={formData.product_id}
                    onValueChange={(value) => setFormData({ ...formData, product_id: value, type: "entrada" })}
                  >
                    <SelectTrigger id="product-in">
                      <SelectValue placeholder="Selecione um produto" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name} (Estoque: {product.current_quantity})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity-in">Quantidade</Label>
                  <Input
                    id="quantity-in"
                    type="number"
                    min="1"
                    value={formData.quantity || ""}
                    onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0, type: "entrada" })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="observation-in">Observação</Label>
                  <Textarea
                    id="observation-in"
                    value={formData.observation}
                    onChange={(e) => setFormData({ ...formData, observation: e.target.value, type: "entrada" })}
                    maxLength={500}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={formData.type !== "entrada"}>
                  Registrar Entrada
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowUpCircle className="h-5 w-5 text-destructive" />
                Saída de Estoque
              </CardTitle>
              <CardDescription>
                Registre saídas de produtos do estoque
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input type="hidden" value="saida" />
                <div className="space-y-2">
                  <Label htmlFor="product-out">Produto</Label>
                  <Select
                    value={formData.product_id}
                    onValueChange={(value) => setFormData({ ...formData, product_id: value, type: "saida" })}
                  >
                    <SelectTrigger id="product-out">
                      <SelectValue placeholder="Selecione um produto" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name} (Estoque: {product.current_quantity})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity-out">Quantidade</Label>
                  <Input
                    id="quantity-out"
                    type="number"
                    min="1"
                    value={formData.quantity || ""}
                    onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0, type: "saida" })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="observation-out">Observação</Label>
                  <Textarea
                    id="observation-out"
                    value={formData.observation}
                    onChange={(e) => setFormData({ ...formData, observation: e.target.value, type: "saida" })}
                    maxLength={500}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={formData.type !== "saida"}>
                  Registrar Saída
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Movements;

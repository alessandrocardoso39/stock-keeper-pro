-- Criar tabela de categorias
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Criar tabela de produtos
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  current_quantity INTEGER NOT NULL DEFAULT 0 CHECK (current_quantity >= 0),
  min_quantity INTEGER NOT NULL DEFAULT 0 CHECK (min_quantity >= 0),
  purchase_price DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (purchase_price >= 0),
  sale_price DECIMAL(10, 2) NOT NULL DEFAULT 0 CHECK (sale_price >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  user_id UUID NOT NULL
);

-- Criar tabela de movimentações
CREATE TABLE public.movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('entrada', 'saida')),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  observation TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  user_id UUID NOT NULL
);

-- Criar tabela de perfis de usuário
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies para categories (acesso a todos os usuários autenticados)
-- CREATE POLICY "Authenticated users can view categories"
--   ON public.categories FOR SELECT
--   TO authenticated
--   USING (true);

-- CREATE POLICY "Authenticated users can insert categories"
--   ON public.categories FOR INSERT
--   TO authenticated
--   WITH CHECK (true);

-- CREATE POLICY "Authenticated users can update categories"
--   ON public.categories FOR UPDATE
--   TO authenticated
--   USING (true);

-- CREATE POLICY "Authenticated users can delete categories"
--   ON public.categories FOR DELETE
--   TO authenticated
--   USING (true);

-- -- RLS Policies para products (usuários só veem seus próprios produtos)
-- CREATE POLICY "Users can view own products"
--   ON public.products FOR SELECT
--   TO authenticated
--   USING (auth.uid() = user_id);

-- CREATE POLICY "Users can insert own products"
--   ON public.products FOR INSERT
--   TO authenticated
--   WITH CHECK (auth.uid() = user_id);

-- CREATE POLICY "Users can update own products"
--   ON public.products FOR UPDATE
--   TO authenticated
--   USING (auth.uid() = user_id);

-- CREATE POLICY "Users can delete own products"
--   ON public.products FOR DELETE
--   TO authenticated
--   USING (auth.uid() = user_id);

-- -- RLS Policies para movements (usuários só veem suas próprias movimentações)
-- CREATE POLICY "Users can view own movements"
--   ON public.movements FOR SELECT
--   TO authenticated
--   USING (auth.uid() = user_id);

-- CREATE POLICY "Users can insert own movements"
--   ON public.movements FOR INSERT
--   TO authenticated
--   WITH CHECK (auth.uid() = user_id);

-- CREATE POLICY "Users can update own movements"
--   ON public.movements FOR UPDATE
--   TO authenticated
--   USING (auth.uid() = user_id);

-- CREATE POLICY "Users can delete own movements"
--   ON public.movements FOR DELETE
--   TO authenticated
--   USING (auth.uid() = user_id);

-- -- RLS Policies para profiles
-- CREATE POLICY "Users can view own profile"
--   ON public.profiles FOR SELECT
--   TO authenticated
--   USING (auth.uid() = id);

-- CREATE POLICY "Users can update own profile"
--   ON public.profiles FOR UPDATE
--   TO authenticated
--   USING (auth.uid() = id);

-- -- Função para criar perfil automaticamente ao registrar
-- CREATE OR REPLACE FUNCTION public.handle_new_user()
-- RETURNS TRIGGER
-- LANGUAGE plpgsql
-- SECURITY DEFINER
-- SET search_path = public
-- AS $$
-- BEGIN
--   INSERT INTO public.profiles (id, email, full_name)
--   VALUES (
--     NEW.id,
--     NEW.email,
--     COALESCE(NEW.raw_user_meta_data->>'full_name', '')
--   );
--   RETURN NEW;
-- END;
-- $$;

-- -- Trigger para criar perfil ao registrar
-- CREATE TRIGGER on_auth_user_created
--   AFTER INSERT ON auth.users
--   FOR EACH ROW
--   EXECUTE FUNCTION public.handle_new_user();

-- Inserir algumas categorias padrão
INSERT INTO public.categories (name) VALUES
  ('Eletrônicos'),
  ('Alimentos'),
  ('Vestuário'),
  ('Ferramentas'),
  ('Escritório'),
  ('Limpeza'),
  ('Outros');
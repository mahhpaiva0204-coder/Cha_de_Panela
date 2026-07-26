-- Rode este script inteiro no SQL Editor do Supabase (Project > SQL Editor > New query)

create extension if not exists pgcrypto;

create table if not exists gifts (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  name text not null,
  link text not null,
  image_url text,
  selected boolean not null default false,
  selected_by text,
  selected_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists gifts_category_idx on gifts (category);

-- Habilita Row Level Security. Como todo acesso do site passa pelas rotas de
-- servidor (que usam a service role key), não precisamos criar policies —
-- a service role sempre ignora RLS. Isso garante que ninguém consiga ler ou
-- escrever na tabela direto pelo navegador usando a anon key.
alter table gifts enable row level security;

-- Seed: lista de presentes inicial -------------------------------------------------

insert into gifts (category, name, link) values
-- 🏠 Banheiro
('Banheiro', 'Cabide para banheiro', 'https://s.shopee.com.br/1964EZQDq'),
('Banheiro', '2 Suportes para banheiro', 'https://s.shopee.com.br/1VxtrBfV8r'),
('Banheiro', 'Cesto de roupa', 'https://s.shopee.com.br/5LAL2ox1mO'),
('Banheiro', 'Gabinete para banheiro', 'https://s.shopee.com.br/8fQmraPRaL'),
('Banheiro', 'Kit lavabo', 'https://s.shopee.com.br/1BKlZiLhSK'),

-- 🍳 Cozinha & Eletrodomésticos
('Cozinha & Eletrodomésticos', 'Açucareiro e saleiro', 'https://s.shopee.com.br/AUsRCNp0kj'),
('Cozinha & Eletrodomésticos', 'Air fryer', 'https://s.shopee.com.br/8fQmsLrktK'),
('Cozinha & Eletrodomésticos', 'Batedeira', 'https://s.shopee.com.br/5LAL20PKR4'),
('Cozinha & Eletrodomésticos', 'Cafeteira', 'https://s.shopee.com.br/80B63tcb5d'),
('Cozinha & Eletrodomésticos', 'Jogo de jantar 20 peças (azul)', 'https://s.shopee.com.br/2qTHRwTiF8'),
('Cozinha & Eletrodomésticos', 'Escorredor de louça', 'https://s.shopee.com.br/2g9Zj6CYKt'),
('Cozinha & Eletrodomésticos', 'Escorredor de macarrão + peneiras', 'https://s.shopee.com.br/30mQPsio7k'),
('Cozinha & Eletrodomésticos', 'Forma de bolo', 'https://s.shopee.com.br/7AbzDRGjXl'),
('Cozinha & Eletrodomésticos', 'Jarra de vidro', 'https://s.shopee.com.br/7VF2bIzvaA'),
('Cozinha & Eletrodomésticos', 'Jogo de copos', 'https://s.shopee.com.br/BSWHMqozs'),
('Cozinha & Eletrodomésticos', 'Jogo de panelas (cor granito)', 'https://s.shopee.com.br/111dH0Bchs'),
('Cozinha & Eletrodomésticos', 'Jogo de 11 potes herméticos', 'https://s.shopee.com.br/5fnAuz3Lve'),
('Cozinha & Eletrodomésticos', 'Jogo de talheres', 'https://s.shopee.com.br/8pkUbqS5p6'),
('Cozinha & Eletrodomésticos', 'Jogo de Utensílios', 'https://s.shopee.com.br/5VTkiYauv7'),
('Cozinha & Eletrodomésticos', 'Kit de potes', 'https://s.shopee.com.br/4AyNemYF8a'),
('Cozinha & Eletrodomésticos', 'Jogos de facas', 'https://s.shopee.com.br/9KglCYAPA1'),
('Cozinha & Eletrodomésticos', 'Liquidificador', 'https://s.shopee.com.br/1gH2fAXsG9'),
('Cozinha & Eletrodomésticos', 'Panela de arroz', 'https://s.shopee.com.br/8AUWHUW2pW'),
('Cozinha & Eletrodomésticos', 'Porta temperos', 'https://s.shopee.com.br/4LI5FxEd87'),
('Cozinha & Eletrodomésticos', 'Processador de alimentos', 'https://s.shopee.com.br/2qTHTG17r5'),
('Cozinha & Eletrodomésticos', 'Sanduicheira', 'https://s.shopee.com.br/9V06yZRyhz'),
('Cozinha & Eletrodomésticos', 'Tábua de cozinha', 'https://s.shopee.com.br/8V7MfyhljU'),
('Cozinha & Eletrodomésticos', 'Armário de cozinha', 'https://s.shopee.com.br/9KglDkWLXc'),
('Cozinha & Eletrodomésticos', 'Mesa mel + 4 cadeiras brancas', 'https://s.shopee.com.br/1BL3V0R0dS'),
('Cozinha & Eletrodomésticos', 'Fruteira', 'https://s.shopee.com.br/7AcGeFTiIg'),

-- 🙏 Os "Abençoados" (Eletros Maiores)
('Os Abençoados (Eletros Maiores)', 'Fogão', 'https://s.shopee.com.br/2BDag9Q8OR'),
('Os Abençoados (Eletros Maiores)', 'Máquina de lavar', 'https://s.shopee.com.br/903qaw0bmz'),
('Os Abençoados (Eletros Maiores)', 'Micro-ondas', 'https://s.shopee.com.br/qhvANS9bG'),
('Os Abençoados (Eletros Maiores)', 'Televisão', 'https://s.shopee.com.br/AUsibp45KN'),

-- 🛋️ Sala & Decoração
('Sala & Decoração', 'Cortina', 'https://s.shopee.com.br/6AjRX6B17i'),
('Sala & Decoração', 'Painel', 'https://s.shopee.com.br/2LWjSyyzv7'),
('Sala & Decoração', 'Tapete de sala', 'https://s.shopee.com.br/W55HIMr6q'),

-- 🛏️ Quarto, Cama, Mesa & Banho
('Quarto, Cama, Mesa & Banho', 'Jogo de lençol e fronhas (Casal)', 'https://s.shopee.com.br/1qaSMgd1xC'),
('Quarto, Cama, Mesa & Banho', 'Kit toalhas de banho e rosto', 'https://s.shopee.com.br/4fudjyGFyX'),
('Quarto, Cama, Mesa & Banho', 'Guarda-roupa Casal', 'https://s.shopee.com.br/4fuvfFrSDF'),

-- 🧹 Limpeza & Utilidades
('Limpeza & Utilidades', 'Mop giratório', 'https://s.shopee.com.br/2Vq99gK9KR'),
('Limpeza & Utilidades', 'Varal de chão', 'https://s.shopee.com.br/6ffi7TRSCN');

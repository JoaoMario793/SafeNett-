import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../')));

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Login
app.post('/api/login', async (req, res) => {
  const { email, senha } = req.body;
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (error) return res.status(401).json({ erro: 'Credenciais inválidas' });
  res.json({ token: data.session.access_token });
});

// --- ROTAS DE NOTÍCIAS (CORRIGIDAS) ---
app.get('/api/noticias', async (req, res) => {
  const { data, error } = await supabase
    .from('noticias')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json(error);
  res.json(data);
});

app.post('/api/noticias', async (req, res) => {
  const { titulo, resumo, link, youtube_url, categoria, data_texto } = req.body;

  const { data, error } = await supabase
    .from('noticias')
    .insert([
      { 
        titulo, 
        resumo, 
        link, 
        youtube_url, 
        categoria, 
        data_texto,
        data: new Date().toISOString()
      }
    ]);

  if (error) {
    console.error("Erro no Supabase:", error);
    return res.status(500).json(error);
  }

  res.json(data);
});

app.delete('/api/noticias/:id', async (req, res) => {
  const { error } = await supabase.from('noticias').delete().eq('id', req.params.id);
  if (error) return res.status(500).json(error);
  res.json({ mensagem: 'Removido com sucesso' });
});

// --- ROTAS DE GOLPES ---
app.get('/api/golpes', async (req, res) => {
  const { data, error } = await supabase.from('golpes').select('*');
  if (error) return res.status(500).json(error);
  res.json(data);
});

app.post('/api/golpes', async (req, res) => {
  const { nome, descricao, categoria } = req.body;
  const { data, error } = await supabase.from('golpes').insert([{ nome, descricao, categoria }]);
  if (error) return res.status(500).json(error);
  res.json(data);
});

app.delete('/api/golpes/:id', async (req, res) => {
  const { error } = await supabase.from('golpes').delete().eq('id', req.params.id);
  if (error) return res.status(500).json(error);
  res.json({ mensagem: 'Removido com sucesso' });
});

// --- ROTAS DE MENSAGENS ---
app.get('/api/mensagens', async (req, res) => {
  const { data, error } = await supabase.from('mensagens').select('*').order('id', { ascending: false });
  if (error) return res.status(500).json(error);
  res.json(data);
});

app.delete('/api/mensagens/:id', async (req, res) => {
  const { error } = await supabase.from('mensagens').delete().eq('id', req.params.id);
  if (error) return res.status(500).json(error);
  res.json({ mensagem: 'Removido com sucesso' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ljcrnursbdgbraxeoddj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqY3JudXJzYmRnYnJheGVvZGRqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUxMzgwMDcsImV4cCI6MjA5MDcxNDAwN30.Kmwa8dMLUC4SCGrgAChyy2cQ3ogsZE9o9aa9edD_gyk';

const supabase = createClient(supabaseUrl, supabaseKey);

async function createUser() {
  const email = 'tester.onco@outlook.com';
  const password = 'onco12345';

  console.log(`Tentando criar usuário: ${email}...`);

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: 'Usuário de Teste Onco',
      }
    }
  });

  if (error) {
    if (error.message.includes('User already registered')) {
      console.log('Usuário já existe. Pronto para login!');
      return;
    }
    console.error('Erro ao criar usuário:', error.message);
    return;
  }

  console.log('Usuário criado com sucesso!', data.user?.id);
}

createUser();

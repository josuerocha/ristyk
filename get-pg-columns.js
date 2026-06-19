import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://kgcmewdontwqnfkwmddp.supabase.co';
const supabaseAnonKey = 'sb_publishable_mBV9sBPVDQt2iIRxNZ6eGA_lPFgT-vi';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function inspectSchema() {
  console.log("=== Attempting to query column list via SQL RPC ===");
  // In Supabase, if there's no custom RPC, we can try to query schemas of tables by trying to insert and catch the validation errors
  // Or we can try to inspect public tables' columns
  
  const tables = ['productos', 'categorias', 'tallas', 'variantes_producto', 'favoritos', 'pedidos', 'detalle_pedido'];
  
  for (const table of tables) {
    console.log(`\n--- Table: ${table} ---`);
    // We try to insert an empty object. If there are required columns or a primary key, it will give a Postgres error detailing columns.
    const { data, error } = await supabase.from(table).insert({}).select();
    if (error) {
      console.log(`Insert result: Error ${error.code} - ${error.message}`);
      console.log('Details:', error.details);
    } else {
      console.log(`Insert result: Success! Data:`, data);
    }
  }
}

inspectSchema();

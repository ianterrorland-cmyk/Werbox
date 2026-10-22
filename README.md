# Werbox

## Configuración

La página de anuncios funciona sin configurar Supabase. Para habilitar el
registro y el inicio de sesión, crea `.env.local` en la raíz del proyecto con:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-publica
```

Reinicia el servidor de desarrollo después de cambiar estas variables. No uses
una clave `service_role` en el frontend.
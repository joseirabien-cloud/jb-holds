# Publicación simple para jbholds.com

## Opción rápida recomendada sin depender de Neubox Hosting

1. Crear un servicio web Node en Render, Railway o Fly.io.
2. Subir este proyecto.
3. Comando de arranque:

```bash
node server.js
```

4. Variables sugeridas:

```text
PORT=4173
JB_HOLDS_DEMO_PASSWORD=una_contraseña_temporal_segura
```

5. En DNS de `jbholds.com`, crear los registros que indique el proveedor.
6. Activar HTTPS desde el proveedor.

## Nota

Esta versión guarda datos en `data/db.json`. Para producción formal conviene migrar después a PostgreSQL o Supabase, pero esta versión ya sirve para usar el sistema en un dominio mientras llega el servidor propio.

## Si no encuentras Node.js en Neubox

Usa Neubox solo para el dominio y publica la app en Render/Railway/Fly.io. Primero obtendrás una URL temporal, por ejemplo:

```text
https://jb-holds.onrender.com
```

Con esa URL ya pueden entrar otras personas. Después, cuando quieras conectar `jbholds.com`, se agregan los registros DNS en Neubox.

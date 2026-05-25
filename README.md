# JB Holds

MVP oficializable del dashboard central de control de resultados de JB Holdings.

## Ejecutar localmente

```bash
npm start
```

Abrir:

```text
http://localhost:4173
```

Dominio previsto:

```text
https://jbholds.com
```

Acceso demo:

```text
jose@jbholdings.com
demo
```

José Irabien queda como **Super Administrador** inicial. Desde **Configuración JB Holds > Usuarios** puede dar de alta usuarios, asignarles rol, estatus y contraseña temporal. Los usuarios con rol sin permisos de edición pueden consultar, pero no modificar la configuración completa.

Los datos se guardan en `data/db.json`. Para alojarlo de forma simple, se puede publicar en Render, Railway, Fly.io o un VPS con Node 20+ y apuntar el DNS de `jbholds.com` al servicio elegido.

## Carga de información

En **Carga semanal** hay dos formas de subir información:

- Captura manual por semana, marca, sucursal y KPI.
- Carga masiva con CSV: descargar la plantilla, llenarla y subirla desde **Subir CSV semanal**.

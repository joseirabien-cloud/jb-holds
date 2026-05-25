const STORAGE_KEY = "jb_holds_mvp_v1";
const IS_SERVER_MODE = location.protocol === "http:" || location.protocol === "https:";

const uid = () => `${Date.now()}_${Math.random().toString(16).slice(2)}`;
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const modules = [
  { id: "dashboard", label: "Dashboard", description: "Control ejecutivo semanal" },
  { id: "captura", label: "Carga semanal", description: "Captura de KPIs configurables" },
  { id: "compromisos", label: "Compromisos", description: "Acuerdos y responsables" },
  { id: "riesgos", label: "Riesgos", description: "Riesgos y mitigación" },
  { id: "reportes", label: "Reportes", description: "Reportes configurables" },
  { id: "minutas", label: "Minutas", description: "Plantillas de comité" },
  { id: "admin", label: "Configuración JB Holds", description: "Administración del sistema" },
  { id: "auditoria", label: "Auditoría", description: "Historial de cambios" }
];

const adminSections = [
  { id: "general", label: "General" },
  { id: "brands", label: "Marcas" },
  { id: "branches", label: "Sucursales" },
  { id: "users", label: "Usuarios" },
  { id: "roles", label: "Roles y permisos" },
  { id: "areas", label: "Áreas" },
  { id: "kpis", label: "KPIs" },
  { id: "formulas", label: "Fórmulas" },
  { id: "semaphores", label: "Semáforos" },
  { id: "customFields", label: "Campos personalizados" },
  { id: "reports", label: "Reportes" },
  { id: "tables", label: "Tablas" },
  { id: "templates", label: "Plantillas" },
  { id: "alerts", label: "Alertas" },
  { id: "documents", label: "Documentos" },
  { id: "projectStatuses", label: "Estados de proyectos" },
  { id: "projectStages", label: "Aperturas" },
  { id: "expenseCategories", label: "Gastos" },
  { id: "riskCategories", label: "Categorías de riesgo" },
  { id: "moduleSettings", label: "Módulos" }
];

const permissionTypes = ["Ver", "Crear", "Editar", "Eliminar", "Aprobar", "Exportar", "Comentar", "Subir archivos", "Cambiar semáforo", "Asignar compromisos", "Ver información sensible"];

// (continuación en el siguiente archivo - app.js es muy largo)

bindEvents();
renderAll();
bootstrapServerMode();

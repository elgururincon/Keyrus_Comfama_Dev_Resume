/* ==========================================================================
   Catálogo de desarrollos — Solución Keyrus-Comfama1 (Y9V636NKY)
   SAP Cloud Application Studio  /  SAP Cloud for Customer
   ========================================================================== */

const SOLUTION_META = {
  id: "Y9V636NKY",
  name: "Keyrus-Comfama1",
  partner: "Keyrus",
  customer: "Comfama (cliente 0007426333)",
  contact: "Geordan Amezquita",
  email: "geordan.amezquita@keyrus.com",
  product: "SAP Cloud for Customer (C4C)",
  baseRelease: "SAP_LEAP 2505 SP01",
  compiler: "1302_FP15",
  version: "100",
  patch: "0034",
  deploymentUnit: "FOUNDATION",
  namespace: "http://0007426333-one-off.sap.com/Y9V636NKY_",
  bcOption: "BACCOMFAMA1 — Customer merge & NIT duplicity check",
};

/* High-level metrics --------------------------------------------------- */
const METRICS = [
  { label: "Business Objects propios",       value: 14 },
  { label: "Extensiones a BOs estándar",     value: 10 },
  { label: "Archivos ABSL (scripts)",        value: 59 },
  { label: "Componentes UI (OWL/QA/TI/EC…)", value: 36 },
  { label: "Embedded Components (EC)",       value: 11 },
  { label: "Cambios sobre pantallas SAP",    value: 56 },
  { label: "Escenarios de comunicación",     value: 8  },
  { label: "Code Lists",                     value: 7  },
];

/* ==========================================================================
   1. CUSTOM BUSINESS OBJECTS
   ========================================================================== */
const CUSTOM_BOS = [
  {
    name: "ActividadesDeVenta",
    purpose: "Estructura base para registrar actividades comerciales de seguimiento (extensión del modelo de actividades CRM).",
    fields: ["ID"],
    ui: ["OWL", "QC", "QT", "QV", "TI", "TT", "WCF", "WCView"],
  },
  {
    name: "ZConstantes",
    purpose: "Tabla central de configuración: usuarios técnicos, claves de API, prefijos y servicios. Permite parametrizar el sistema sin modificar el código ABSL.",
    fields: [
      "ID (Constante)", "Desc", "Valor",
      "Claves: ERP-User, APIKey Delta empresas/personas, Usuario técnico Odata, credenciales CEN…"
    ],
    ui: ["OWL", "OIF", "PTP", "QA", "WCF", "WCView"],
    notes: "Soporte para credenciales y endpoints de los escenarios Delta y CEN (12 entradas predefinidas).",
  },
  {
    name: "Contactabilidad",
    purpose: "Histórico de contacto del asesor con el cliente: registra cada actividad ligada a un empleado y a un cliente, junto con la fecha y un indicador.",
    fields: ["ContcEmployee (clave alterna)", "node Docs[0..n]: ContcAct, ContcCust, ContcDate, ContcInd"],
    ui: [],
  },
  {
    name: "CustomerDuplicateValidator",
    purpose: "Diccionario de tuplas (País + Tipo Doc + Nº Doc) usado para detectar clientes duplicados al crear/modificar en C4C. Soporta el control de NIT.",
    fields: ["Country", "NumDoc", "DocType", "CustUUID"],
    ui: [],
  },
  {
    name: "CustomerInvoice",
    purpose: "Modelo propio de factura del cliente con seguimiento de estado financiero (facturado / compensado) y consulta del estado CEN (DIAN / Carvajal).",
    fields: [
      "CIID, CIDesc", "CICustomer / CICustomerName", "CIPayer / CIPayerName",
      "CIValue (Amount), CIDate, CIDueDate", "CISalesOrg, CIType (InvoiceType), CIChannel, CIBuyerName",
      "CIEstadoFac (EstadoFacturado), CIEstadoCom (EstadoCompensado)", "CIOrder, CICENStatus", "AttachmentFolder",
    ],
    actions: ["CenFinan (consulta servicio de facturación electrónica)"],
    ui: ["OWL", "QC", "QT", "QV", "TI", "TT", "EC", "WCF", "WCView"],
    badges: ["[WithAdministrativeData]", "[ChangeHistory]"],
  },
  {
    name: "CustomerMergeHelper",
    purpose: "BO auxiliar que apoya la fusión de clientes duplicados entre C4C y el ERP. Se llena con candidatos y se ejecuta por lotes.",
    fields: ["IntID", "CustNumber", "CustType", "CustomerUUID", "Source", "JobError", "MergeInd"],
    actions: ["MergeExecute (orquesta la fusión vía servicio externo)", "Rem (limpieza en lotes de 200)"],
    ui: ["OWL", "OIF", "PTP", "QA", "WCF", "WCView"],
    mdr: "MergeMDR — Mass Data Run programable",
  },
  {
    name: "EstadoAseguramientoCQ",
    purpose: "Histórico de los cambios del campo 'Estado de Aseguramiento' en una oferta de cliente. Cada modificación queda registrada con fecha, usuario y nuevo estado.",
    fields: [
      "IDSalesCuote (clave alterna)", "Contador",
      "node Modif[0..n]: Fecha, EstadoAse, IDUser, User",
    ],
    ui: ["EC"],
  },
  {
    name: "FaseVentasOpp",
    purpose: "Histórico de los cambios de la 'Fase de Ventas' en una Oportunidad. Permite auditar la evolución del ciclo de ventas.",
    fields: [
      "IDopp (clave alterna)", "Contador",
      "node Modif[0..n]: Fecha, FaseVentas, IDUser, User",
    ],
    ui: ["EC"],
  },
  {
    name: "InternalAttachment",
    purpose: "BO contenedor para adjuntos internos asociados a una oferta de cliente (uso desde Embedded Components).",
    fields: ["CuoteID", "AttachmentFolder"],
    ui: ["EC"],
  },
  {
    name: "NotesHistory",
    purpose: "Histórico de notas con colección de textos múltiples, vinculable a otros objetos.",
    fields: ["ID", "NotesQty", "TextCollection [MultipleTexts]"],
    ui: [],
  },
  {
    name: "BO_Pedido_Factura",
    purpose: "Tabla de cruce entre número de pedido y número de factura. Sirve como referencia de trazabilidad para reporting.",
    fields: ["Numero_Factura", "ID_Externo", "ID_Pedido"],
    ui: [],
  },
  {
    name: "ReglaTipoAtencion",
    purpose: "Mapeo entre el Business Role del usuario y el 'Tipo de atención' del Ticket. Permite asignar tipos de atención automáticamente según el rol del agente.",
    fields: ["RoleID (clave alterna)", "TipoAtencionID"],
    ui: ["OWL", "QC", "QT", "QV", "TI", "TT", "WCF", "WCView"],
  },
  {
    name: "TaskHistory",
    purpose: "Registro de cambios de tareas (Task / Activity) — usuario, nombre, fecha y hora.",
    fields: ["TaskID", "UserID", "UserName", "DateTime", "Date"],
    ui: [],
  },
  {
    name: "ZJob",
    purpose: "BO 'sin estado' que sirve como contenedor para una acción programada (Mass Data Run). Lanza el script que cierra masivamente actividades del tipo 'llamada'.",
    fields: ["Aux (Indicator)"],
    actions: ["zJobScript (cierra actividades type 86 — llamadas — en estado abierto y completa cuestionarios)"],
    ui: ["OWL", "OIF", "PTP", "QA", "WCF", "WCView"],
    mdr: "zJobMDR — ejecución paralela programable",
  },
];

/* ==========================================================================
   2. EXTENSIONES A BUSINESS OBJECTS ESTÁNDAR (.xbo)
   ========================================================================== */
const XBO_EXTENSIONS = [
  {
    target: "Customer",
    file: "Customer.xbo",
    purpose: "Indicadores y datos auxiliares en Common para soportar la validación de duplicidad de NIT, la integración Delta con ERP y el control de fusión.",
    fields: [
      "Ind, Indic, IndFu, IndDup, IndDel (indicadores de proceso)",
      "ERPCustomerID, ERPCustomerS (vínculo con cliente en ERP)",
      "LastInteraction (última interacción)",
      "auxEmp",
    ],
    nodes: ["AddressInformation", "Common", "Identification", "CurrentEmployeeResponsible"],
  },
  {
    target: "BusinessPartner",
    file: "ExtBusinessPartner.xbo",
    purpose: "Acciones de integración 'Delta' que sincronizan cuentas (empresas) y personas con dos sistemas externos vía web service (REST con OAuth/JWT).",
    fields: ["indic", "IdEmployee"],
    nodes: ["IndustryBanking (con sub-nodos CoverageTeam, EmploymentDetails, Income, Objectives, NetAssets, Regulatory, AdditionalIncome, CommercialBankingAccountAttributes)"],
    actions: ["DeltaAccounts", "DeltaAccountsERP", "DeltaIndividual", "DeltaIndividualERP", "RelacionesIC", "fechareset"],
  },
  {
    target: "BusinessPartner",
    file: "ExtBusinessPartnerz.xbo",
    purpose: "Campo auxiliar 'indice' en Common para flujos de duplicidad.",
    fields: ["Common.indice"],
  },
  {
    target: "Activity",
    file: "Activity.xbo",
    purpose: "Identificación del asesor que atendió la llamada y referencia a la Oportunidad. Soporta los reportes de contactabilidad.",
    fields: ["AsesorLlamada", "IDAsesorLlamada", "UUIDAsesorLlamada", "Opportunity", "ActivityNote", "ActivityNotesHistory"],
  },
  {
    target: "Contract",
    file: "ExtContracts.xbo",
    purpose: "Campos de control financiero del contrato (total, ejecutado, disponible), histórico de Otrosíes, integración OData con datos externos y notificaciones por correo.",
    fields: [
      "DestinatariosString (lista de e-mails para workflow)", "flag",
      "total, totalejecu, totaldisp (montos)", "ejecuIva (indicador)",
      "origen (CustomerTransactionDocumentOriginTypeCode)",
      "ValuePart1, ValuePart2 (escenario PesContract)",
    ],
    nodes: [
      "CoveredObject",
      "Item — con campos zradv, totaladic (adiciones)",
      "Otrosi[0..n] — Descripción, Estado (Otrosi codelist), Valor, …",
      "PedidoZ — pedidos relacionados",
      "AdicionDisminucionLog — log de adiciones/disminuciones",
    ],
    actions: ["refresh", "sendmail"],
  },
  {
    target: "CustomerQuote",
    file: "CustomerQuote.xbo",
    purpose: "Núcleo del flujo comercial: añade lógica de descuento/recargo, simulación contra ERP (CPI), enlace con contratos, bloqueos de facturación y un robusto histórico de estado de aseguramiento.",
    fields: [
      "ImporteFinal, Descuento, Recargo (montos)",
      "OnContract, valido, valido2, indi (flags de validación)",
      "InternalTxt, Note, NotesHistory",
      "AllowSaveQuote (default true)", "PedidoZPV2SimulatedWithSuccessSDK",
      "SubmitButtonEnabled", "ExecutedContractRefresh", "ExecuteAutomaticSimulation",
      "BloqueodeFacturacion (codelist BloqueoFacturacion)", "BloqueodeFacturacion1 (estándar)",
      "ContractHeader", "ModEstAseg (contador)",
    ],
    nodes: ["Item — con img, Tittle, DtoRecargo, Tarifa, Text2, ValorUnitario, IDContrato, extContrato"],
    actions: [
      "EnableSubmitButton",
      "Refresh",
      "SubmitSalesOrderForValueContracts (envía a ERP via CPI)",
      "SimulateSalesOrderForValueContracts (simulación previa)",
      "zsimular / zfinalizar (wrappers UI)",
      "AddCreditToRelatedContract",
      "DeleteSalesOrder",
      "RequestExternalData", "RequestSalesOrderRequest (action-validations)",
    ],
  },
  {
    target: "Opportunity",
    file: "Opportunity.xbo",
    purpose: "Inversión multipartita del proyecto y control de validaciones obligatorias por fase de ventas (anexos, lugar y dirección de prestación, materiales).",
    fields: [
      "IND, ItensHaveBeenChanged, AllowSaveOpportunity (default true)",
      "ModFaseV (contador histórico fase de ventas)",
      "InvAlInter (Inversión Aliado Internacional)",
      "InvCom (Inversión Comfama)",
      "InvTPro (Inversión Total Proyecto)",
    ],
    nodes: ["Item con planes de ingresos y cantidades", "Party con contactos y competidores"],
  },
  {
    target: "ServiceRequest (Ticket)",
    file: "Ticket.xbo",
    purpose: "Captura del cuerpo del último correo entrante para mostrarlo en pantalla (parseo HTML→texto), determinación automática del asesor comercial responsable y trazabilidad de comunicaciones.",
    fields: [
      "Languaje (default ES)", "ind", "txt",
      "BodyEmail (cuerpo limpio del último mail)",
      "[Transient] Test",
    ],
    nodes: ["Item", "ServiceReferenceObject"],
  },
  {
    target: "Employee",
    file: "Employee.xbo",
    purpose: "Marcador de extensión sobre Employee — punto de ampliación previsto sin lógica activa.",
    fields: [],
    nodes: ["AddressInformation", "Common", "Identification"],
  },
  {
    target: "Holidays (BO propio extendido)",
    file: "Holidays.bo",
    purpose: "BO de calendario de festivos con acción de carga masiva desde archivo CSV adjunto.",
    actions: ["Upload (parsea adjunto y crea nodos Days)", "Rem (elimina la instancia)"],
  },
];

/* ==========================================================================
   3. LÓGICA ABSL — agrupada por evento / propósito
   ========================================================================== */
const ABSL_SCRIPTS = [
  /* ----- Customer ----------------------------------------------------- */
  {
    bo: "Customer", node: "Root", trigger: "BeforeSave",
    category: "Validación",
    lines: 234,
    description: "Validación de duplicidad por NIT antes de guardar el cliente. Resuelve usuario actual, descarta usuarios técnicos definidos en ZConstantes (clave '1' = ERP-User, '8' = Usuario técnico OData) y consulta CustomerDuplicateValidator para evitar duplicados.",
  },
  {
    bo: "Customer", node: "Root", trigger: "Validation OnSave",
    category: "Validación",
    lines: 87,
    description: "Bloqueo de salvamento condicional según el Business Role del usuario (caso 'ALIADO_CSS'). Mensajes multilingües (ES/EN) preparados como código preparatorio.",
  },
  {
    bo: "Customer", node: "TaxNumber", trigger: "BeforeSave / AfterModify",
    category: "Sincronización",
    description: "Mantiene CustomerDuplicateValidator sincronizado con los cambios en TaxNumber del cliente (clave Country + DocType + NumDoc).",
  },
  {
    bo: "Customer", node: "Relationship", trigger: "BeforeSave",
    category: "Sincronización",
    lines: 95,
    description: "Sincronización de relaciones B2B/B2C con servicio externo cuando se modifican datos del contacto (teléfono, email, cargo, dirección). Excluye usuarios técnicos.",
  },

  /* ----- Business Partner (Delta) ------------------------------------- */
  {
    bo: "BusinessPartnerSolutionExtensions", node: "Root", trigger: "Action: DeltaAccounts",
    category: "Integración",
    lines: 279,
    description: "Sincroniza una cuenta (empresa) con un sistema externo: obtiene token JWT vía SceDeltaAccountsToken, arma payload JSON, llama al endpoint y procesa la respuesta. Credenciales y endpoints vienen de ZConstantes (claves 2–4).",
  },
  {
    bo: "BusinessPartnerSolutionExtensions", node: "Root", trigger: "Action: DeltaAccountsERP",
    category: "Integración",
    lines: 277,
    description: "Variante de DeltaAccounts orientada al sistema ERP (mismo mecanismo, diferente endpoint).",
  },
  {
    bo: "BusinessPartnerSolutionExtensions", node: "Root", trigger: "Action: DeltaIndividual / DeltaIndividualERP",
    category: "Integración",
    lines: 379,
    description: "Equivalentes para personas naturales: dos acciones gemelas (379 líneas cada una) que sincronizan el BP individual con sistemas externos vía OAuth + REST.",
  },
  {
    bo: "BusinessPartnerSolutionExtensions", node: "Root", trigger: "Action: RelacionesIC",
    category: "Integración",
    lines: 84,
    description: "Sincronización de relaciones de contactos (Industry & Commerce). Actualmente en stand-by — código preparado y comentado.",
  },
  {
    bo: "BusinessPartnerSolutionExtensions", node: "Root", trigger: "Action: fechareset",
    category: "Utilidad",
    description: "Reinicializa el campo de fecha de la última sincronización Delta.",
  },

  /* ----- Customer Quote ----------------------------------------------- */
  {
    bo: "CustomerQuote", node: "Root", trigger: "BeforeSave",
    category: "Negocio",
    lines: 1058,
    description: "Núcleo del flujo de oferta: registra cambios de Estado de Aseguramiento en EstadoAseguramientoCQ, gestiona descuentos/recargos/Importe final, controla si la oferta está sobre contrato y aplica reglas de bloqueo de facturación.",
    highlight: true,
  },
  {
    bo: "CustomerQuote", node: "Root", trigger: "Action: SubmitSalesOrderForValueContracts",
    category: "Integración",
    lines: 172,
    description: "Construye la request del web service CPI 'ZdsdCreaPedidoSales' para crear el pedido en ERP (DocType ZPV2, RefdocCat G). Valida Sales Org, Canal y Sector y devuelve mensajes de error legibles.",
  },
  {
    bo: "CustomerQuote", node: "Root", trigger: "Action: SimulateSalesOrderForValueContracts",
    category: "Integración",
    description: "Simulación previa: misma estructura que el submit pero sin commit; alimenta indicadores como PedidoZPV2SimulatedWithSuccessSDK.",
  },
  {
    bo: "CustomerQuote", node: "Root", trigger: "Action: zsimular / zfinalizar",
    category: "UI",
    description: "Wrappers ligeros para los botones de simulación y finalización: orquestan RequestExternalData() y RequestSalesOrderRequest().",
  },
  {
    bo: "CustomerQuote", node: "Root", trigger: "Action: AddCreditToRelatedContract",
    category: "Negocio",
    description: "Añade crédito (consumo) al contrato relacionado con la oferta — uso en escenarios de Contratos de Valor.",
  },
  {
    bo: "CustomerQuote", node: "Root", trigger: "Action: EnableSubmitButton / Refresh / DeleteSalesOrder",
    category: "UI",
    description: "Acciones de soporte para habilitar/refrescar el botón de envío y permitir eliminar pedidos asociados ante errores.",
  },
  {
    bo: "CustomerQuote", node: "Root", trigger: "Validation OnSave / Event OnDelete / AfterModify",
    category: "Validación / Sincronización",
    description: "Validación general de salvamento, limpieza al eliminar y propagación al modificar ítems (lógica de items modificados para forzar nueva simulación).",
  },

  /* ----- Contract ----------------------------------------------------- */
  {
    bo: "Contract", node: "Root", trigger: "BeforeSave",
    category: "Negocio",
    lines: 302,
    description: "Heredar origen y modalidad del proceso desde la Oportunidad relacionada; sanitizar lista de destinatarios para workflows; aplicar reglas de cabecera sobre Items y Credit.",
    highlight: true,
  },
  {
    bo: "Contract", node: "Root", trigger: "AfterModify",
    category: "Negocio",
    lines: 212,
    description: "Recalcula total / total ejecutado / total disponible del contrato a partir de los Items y los Otrosíes (adiciones / disminuciones).",
  },
  {
    bo: "Contract", node: "Item / Credit", trigger: "BeforeSave",
    category: "Validación",
    description: "Validaciones de líneas y de créditos del contrato (campos obligatorios, integridad de montos).",
  },
  {
    bo: "Contract", node: "Root", trigger: "Action: sendmail",
    category: "Integración",
    description: "Crea una EmailActivity prellenada (asunto, destinatarios, cuerpo) y la dispara desde el contrato.",
  },
  {
    bo: "Contract", node: "Root", trigger: "Action: refresh",
    category: "UI",
    description: "Alternador del flag de refresh para forzar el recálculo en pantalla.",
  },
  {
    bo: "Contract", node: "Root", trigger: "Validation OnSave",
    category: "Validación",
    description: "Validaciones específicas según el tipo de proceso del contrato (ZWK1) y existencia de líneas.",
  },

  /* ----- Opportunity -------------------------------------------------- */
  {
    bo: "Opportunity", node: "Root", trigger: "BeforeSave",
    category: "Negocio",
    lines: 260,
    description: "Cálculo de inversiones (Aliado / Comfama / Total Proyecto), registro de fase de ventas en FaseVentasOpp con timestamp + usuario, y control de cambios de items.",
  },
  {
    bo: "Opportunity", node: "Root", trigger: "Validation OnSave",
    category: "Validación",
    lines: 71,
    description: "Reglas duras por fase Z02-Z09: obligatorio al menos un material, anexos cuando GroupCode=Z032, y campos 'Lugar/Dirección de prestación' por línea.",
  },
  {
    bo: "Opportunity", node: "Root", trigger: "AfterModify",
    category: "Sincronización",
    description: "Hereda 'ContratoFlujo' desde el contrato relacionado (BusinessTransactionDocumentReference type 2004) cuando aplica.",
  },
  {
    bo: "Opportunity", node: "Item", trigger: "BeforeSave",
    category: "Negocio",
    description: "Reglas a nivel de ítem de oportunidad.",
  },

  /* ----- Tickets ------------------------------------------------------ */
  {
    bo: "ServiceRequest (Ticket)", node: "Root", trigger: "BeforeSave",
    category: "Negocio",
    lines: 263,
    description: "Determinación automática del asesor comercial (party 142 del Customer) y extracción del cuerpo del último correo (parseo HTML, eliminación de &nbsp; y firmas).",
    highlight: true,
  },
  {
    bo: "ServiceRequest (Ticket)", node: "Root", trigger: "AfterModify",
    category: "Negocio",
    lines: 60,
    description: "Marca el ticket según el tipo de comunicación (interacción 86 = visita, 39 = correo): establece flag Tuvorespuesta y código de comunicación (101/111).",
  },

  /* ----- Activity ----------------------------------------------------- */
  {
    bo: "Activity", node: "Root", trigger: "BeforeSave",
    category: "Negocio",
    lines: 187,
    description: "Para llamadas (GroupCode 86), captura el asesor que las atendió. Al completar (status 3) propaga el responsable y crea un registro de Contactabilidad asociado al cliente y a la fecha.",
  },

  /* ----- BOs propios -------------------------------------------------- */
  {
    bo: "CustomerMergeHelper", node: "Root", trigger: "Action: MergeExecute",
    category: "Integración",
    lines: 90,
    description: "Recorre la lista de candidatos de fusión, busca duplicados activos del mismo NIT en C4C, y llama al servicio CustomerMerge (REST) para consolidarlos. Marca errores en JobError.",
  },
  {
    bo: "CustomerMergeHelper", node: "Root", trigger: "Action: Rem",
    category: "Utilidad",
    description: "Borra hasta 200 registros del helper por ejecución (limpieza por lotes).",
  },
  {
    bo: "CustomerMergeHelper", node: "Root", trigger: "AfterModify",
    category: "Sincronización",
    description: "Al modificar, busca el cliente por InternalID y completa los campos CustomerUUID / CustNumber / CustType.",
  },
  {
    bo: "CustomerInvoice", node: "Root", trigger: "Action: CenFinan",
    category: "Integración",
    lines: 92,
    description: "Consulta al web service de facturación electrónica (Carvajal/CEN) usando credenciales de ZConstantes (claves 9–12). Devuelve y persiste el estado de la consulta en CICENStatus.",
  },
  {
    bo: "CustomerInvoice", node: "Root", trigger: "BeforeSave",
    category: "Sincronización",
    lines: 75,
    description: "Completa nombre del cliente y del pagador resolviéndolos vía Customer.QueryByIdentification.",
  },
  {
    bo: "EstadoAseguramientoCQ", node: "Root", trigger: "BeforeSave",
    category: "Sincronización",
    description: "Recalcula el Contador de modificaciones registradas (cuenta nodos Modif).",
  },
  {
    bo: "FaseVentasOpp", node: "Root", trigger: "BeforeSave",
    category: "Sincronización",
    description: "Equivalente al de EstadoAseguramientoCQ: actualiza el contador de cambios de fase de ventas.",
  },
  {
    bo: "ReglaTipoAtencion", node: "Root", trigger: "BeforeSave + Validation OnSave",
    category: "Validación",
    description: "Sanea espacios en RoleID/TipoAtencionID y valida que el rol no esté vacío.",
  },
  {
    bo: "ZJob", node: "Root", trigger: "Action: zJobScript",
    category: "Negocio",
    lines: 26,
    description: "Job programable: cierra masivamente actividades type 86 (llamadas) en estado abierto entre 2020-12-17 y 2021-03-16, completando los cuestionarios asociados.",
  },
  {
    bo: "Holidays", node: "Root", trigger: "Action: Upload",
    category: "Utilidad",
    lines: 42,
    description: "Carga un archivo de festivos: parsea el contenido CSV (separador coma, fechas YYYY-MM-DD), crea un nodo Days por cada fecha.",
  },
  {
    bo: "Holidays", node: "Root", trigger: "Action: Rem",
    category: "Utilidad",
    description: "Elimina la instancia (this.Delete()).",
  },

  /* ----- BADIs (Application Exits) ------------------------------------ */
  {
    bo: "BADI ExitForGettingWorkflowRecipients (Destinatarios)", node: "—", trigger: "DETERMINE_CUST_RECIP",
    category: "BAdI",
    lines: 46,
    description: "Para workflows de Contract: lee el campo 'DestinatariosString' del contrato, lo trocea por ';' y devuelve un email por destinatario.",
  },
  {
    bo: "BADI ExitForGettingWorkflowRecipients (Cliente / Opp)", node: "—", trigger: "DETERMINE_CUST_RECIP",
    category: "BAdI",
    lines: 34,
    description: "Para workflows de Opportunity: devuelve como destinatario al ProspectParty (cliente) de la oportunidad.",
  },
  {
    bo: "BADI ExitForGettingWorkflowAttachment", node: "—", trigger: "GET_EXT_ATTACHMENT",
    category: "BAdI",
    lines: 47,
    description: "Adjunta automáticamente los documentos del contrato (todos los del AttachmentFolder) a los correos de workflow que se disparan a partir de él.",
  },

  /* ----- Reuse function ----------------------------------------------- */
  {
    bo: "Reuse Library", node: "Function", trigger: "ShouldShowInversionExtFields",
    category: "Utilidad",
    description: "Devuelve true cuando el SalesCycleCode = Z09 — controla la visibilidad de los campos de Inversión en la Oportunidad.",
  },
];

/* ==========================================================================
   4. SERVICIOS DE COMUNICACIÓN (Web Services / Integración externa)
   ========================================================================== */
const COMM_SCENARIOS = [
  {
    name: "CEN",
    direction: "Outbound (SOAP)",
    purpose: "Consulta de Facturación Electrónica — operación 'os_ERP110_Facturacion_Electonica_Download_SI' (Carvajal).",
    consumer: "CustomerInvoice.CenFinan",
  },
  {
    name: "CENQA",
    direction: "Outbound (SOAP)",
    purpose: "Variante QA del escenario CEN. Incluye además la operación 'ZdsdCreaPedidoSales' para creación de pedidos.",
    consumer: "CustomerInvoice / CustomerQuote (QA)",
  },
  {
    name: "CPI",
    direction: "Outbound (SOAP)",
    purpose: "Integración productiva con SAP Cloud Platform Integration → ERP para crear pedidos de venta a partir de contratos de valor (DocType ZPV2).",
    consumer: "CustomerQuote.SubmitSalesOrderForValueContracts",
  },
  {
    name: "SCECustomerMerge",
    direction: "Outbound (REST/JSON)",
    purpose: "Servicio externo de fusión de clientes (consolidación de duplicados con ERP).",
    consumer: "CustomerMergeHelper.MergeExecute",
  },
  {
    name: "SceDeltaAccounts / SceDeltaAccountsToken",
    direction: "Outbound (REST + OAuth/JWT)",
    purpose: "Sincronización delta de cuentas con sistema externo: primero el token, luego los datos. Credenciales en ZConstantes (claves 2–4).",
    consumer: "BusinessPartnerSolutionExtensions.DeltaAccounts",
  },
  {
    name: "DeltaSce",
    direction: "Outbound (REST + OAuth/JWT)",
    purpose: "Sincronización delta de personas (BPs individuales) con sistema externo de origen.",
    consumer: "BusinessPartnerSolutionExtensions.DeltaIndividual",
  },
  {
    name: "DeltaTokenSce",
    direction: "Outbound (REST)",
    purpose: "Obtención del token JWT que autentica al escenario DeltaSce.",
    consumer: "Llamado previamente desde DeltaIndividual / DeltaIndividualERP",
  },
  {
    name: "SceRelationCRM",
    direction: "Outbound (REST)",
    purpose: "Sincronización de relaciones de contacto B2B con sistema externo.",
    consumer: "Customer.Relationship / RelacionesIC",
  },
];

/* ==========================================================================
   5. EMBEDDED COMPONENTS (EC) — UI insertados en pantallas SAP
   ========================================================================== */
const EMBEDDED_COMPONENTS = [
  { name: "PedidosZ",                   purpose: "Tab de pedidos relacionados dentro del Contrato." , host: "Contract" },
  { name: "AdicionDisminucionTab",      purpose: "Tab que muestra el log de Adiciones / Disminuciones del Contrato.", host: "Contract" },
  { name: "Otrosi",                     purpose: "Tab para registrar y consultar Otrosíes (modificaciones del contrato).", host: "Contract" },
  { name: "TaskNotesHistory",           purpose: "Histórico de notas de la Tarea (Activity).", host: "Activity / Task" },
  { name: "SalesOrderNotes",            purpose: "Notas internas dentro de la oferta de cliente.", host: "CustomerQuote" },
  { name: "InternalAttachments",        purpose: "Adjuntos internos de la oferta (uso del BO InternalAttachment).", host: "CustomerQuote" },
  { name: "OpportunityHistoryCustom",   purpose: "Histórico de cambios sobre la oportunidad.", host: "Opportunity" },
  { name: "CustomerInvoice_EC",         purpose: "Componente embebido del BO CustomerInvoice para insertar en otras pantallas.", host: "—" },
  { name: "InternalAttachment.EC",      purpose: "Componente EC propio del BO InternalAttachment.", host: "CustomerQuote" },
  { name: "FaseVentasOpp.EC",           purpose: "Historial de Fase de Ventas mostrado dentro de la Oportunidad.", host: "Opportunity" },
  { name: "EstadoAseguramiento.EC",     purpose: "Historial de Estado de Aseguramiento embebido en la oferta.", host: "CustomerQuote" },
];

/* ==========================================================================
   6. CODE LISTS / DATA SOURCES / OUTROS
   ========================================================================== */
const CODELISTS = [
  { id: "Constantes",        desc: "Configuración técnica (12 entradas)", values: "ERP-User, APIKeys Delta, Usuario técnico OData, credenciales y servicio CEN…" },
  { id: "InvoiceType",       desc: "Tipos de factura", values: "ZANU, ZFBC, ZFVB, ZFVE, ZNCB, ZNCR, ZNDB, ZNDS, ZPVE, ZSNC, ZNCI" },
  { id: "EstadoFacturado",   desc: "Estado de facturación", values: "C = Facturado" },
  { id: "EstadoCompensado",  desc: "Estado compensado", values: "A = No compensado, C = Compensado" },
  { id: "EstadoAseguramiento", desc: "Estados del proceso de aseguramiento", values: "101 Programación solicitada · 111 En proceso · 121 Modificación · 131 En activación · 141 En prestación · 151 Devuelto · 161 Cancelado" },
  { id: "BloqueoFacturacion", desc: "Motivos de bloqueo de facturación (24 valores)", values: "Desde 01 'Bloqueo general' hasta 30 'Autoriz. modif. precio' — cubre verificaciones, anexos, autorizaciones…" },
  { id: "Otrosi",            desc: "Estados de Otrosí del contrato", values: "1 Ejecución · 2 Falta documento · 3-4 Falta firma · 5 Firma SECOP · 6-7 Firmado · 8 N/A" },
];

const DATA_SOURCES = [
  { name: "AdicionDisminucionLog", purpose: "Log de adiciones y disminuciones de contrato — base para reportes financieros." },
  { name: "CustomerInvoice",       purpose: "Vista de Customer Invoice para reporting analítico." },
  { name: "EstadoAseguramiento",   purpose: "Histórico del estado de aseguramiento por oferta — base de reportes de seguimiento." },
  { name: "FaseVentasOpp",         purpose: "Histórico de fase de ventas — base de reportes de ciclo comercial." },
  { name: "OpportunityHistory",    purpose: "Histórico completo de la oportunidad para análisis temporal." },
  { name: "TaskHistory",           purpose: "Histórico de tareas / actividades — base de reportes de gestión." },
];

const UI_CHANGES_SUMMARY = [
  { type: "AddExtensionField",   count: 36, purpose: "Agregar los campos de extensión a las pantallas estándar (Customer, Contract, Opportunity, Quote, Service Request, Activity…)." },
  { type: "AddCondition",        count: 30, purpose: "Reglas de visibilidad / habilitación dinámica sobre campos y secciones." },
  { type: "AddRemoveECToScreen", count: 24, purpose: "Insertar los Embedded Components custom (Otrosi, PedidosZ, AdicionDisminucionTab, FaseVentasOpp, EstadoAseguramiento, etc.) en las pantallas SAP." },
  { type: "AddCustomAction",     count: 18, purpose: "Añadir los botones que disparan las acciones ABSL (zsimular, zfinalizar, sendmail, refresh, DeltaAccounts…)." },
];

/* ==========================================================================
   Export to window (for the HTML to consume)
   ========================================================================== */
window.SOLUTION = {
  meta: SOLUTION_META,
  metrics: METRICS,
  customBOs: CUSTOM_BOS,
  xboExtensions: XBO_EXTENSIONS,
  abslScripts: ABSL_SCRIPTS,
  commScenarios: COMM_SCENARIOS,
  embeddedComponents: EMBEDDED_COMPONENTS,
  codelists: CODELISTS,
  dataSources: DATA_SOURCES,
  uiChanges: UI_CHANGES_SUMMARY,
};

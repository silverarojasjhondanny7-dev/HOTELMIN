// services/dashboardAIService.js
import { Groq } from 'groq-sdk';
import pool from '@/utils/db';

class DashboardAIService {
  constructor() {
    this.groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
    
    this.dbSchema = `
    ESQUEMA COMPLETO DE LA BASE DE DATOS DEL HOTEL:
    
    TABLAS PRINCIPALES Y SUS RELACIONES:
    
    1. Habitacion (Información de habitaciones)
       - IDHabitacion (PK): ID único de la habitación
       - NumeroHabitacion: Número de habitación (ej: 101, 102)
       - IDPiso: Piso donde está ubicada
       - IDTipo: FK a TipoHabitacion
       - IDEstado: FK a EstadoHabitacion
       - Precio: Precio por noche de la habitación
       - FechaCreacion: Fecha de registro en el sistema
    
    2. TipoHabitacion (Tipos de habitaciones disponibles)
       - IDTipo (PK): ID del tipo
       - NombreTipo: Simple, Doble, Suite, Matrimonial, etc.
       - Descripcion: Descripción del tipo
       - Capacidad: Número de personas
    
    3. EstadoHabitacion (Estados posibles de habitaciones)
       - IDEstado (PK): ID del estado
       - NombreEstado: Disponible, Ocupada, Mantenimiento, Limpieza, etc.
    
    4. Estancia (Reservas y estadías)
       - IDEstancia (PK): ID único de la estancia
       - tipoEstancia: Tipo de reserva
       - fechaReserva: Fecha en que se hizo la reserva
       - fechEntrada: Fecha de check-in
       - fechSalida: Fecha de check-out
       - estado: Estado actual (confirmada, cancelada, completada)
       - montoTotal: Monto total a pagar
       - montoAdelanto: Monto de adelanto pagado
       - observaciones: Notas adicionales
    
    5. Pago (Pagos realizados)
       - IDPago (PK): ID del pago
       - fechaPago: Fecha del pago
       - montoPago: Monto pagado
       - IDEstancia: FK a Estancia
    
    6. Huesped (Información de huéspedes)
       - IDHuesped (PK): ID del huésped
       - tipoDocumento: DNI, Pasaporte, etc.
       - nombres: Nombres del huésped
       - apellidos: Apellidos del huésped
       - telefono: Teléfono de contacto
       - email: Correo electrónico
       - procedencia: Ciudad/país de origen
    
    7. EstanciaHabitacion (Relación muchos a muchos: Estancia-Habitacion)
       - IDEstancia: FK a Estancia
       - IDHabitacion: FK a Habitacion
    
    8. EstanciaHuesped (Relación muchos a muchos: Estancia-Huesped)
       - IDEstancia: FK a Estancia
       - IDHuesped: FK a Huesped
    
    9. Venta (Ventas de productos)
       - IDVenta (PK): ID de la venta
       - IDProducto: FK a Producto
       - cantidadVendida: Cantidad vendida
       - totalVenta: Total de la venta
       - montoPagado: Monto pagado
       - IDUsuario: Usuario que realizó la venta
       - fechaVenta: Fecha de la venta
    
    10. Producto (Productos disponibles)
        - IDProducto (PK): ID del producto
        - nomProducto: Nombre del producto
        - precio: Precio unitario
        - cantidad: Stock disponible
    
    TIPOS DE VISUALIZACIÓN DISPONIBLES:
    - "chart": Solo gráfico (line, bar, pie, doughnut)
    - "table": Solo tabla de datos
    - "both": Gráfico + tabla detallada
    
    FORMATOS DE VALOR:
    - "currency": Moneda peruana (S/)
    - "number": Números normales
    - "percentage": Porcentajes

    PARA LOS PAGOS PENDIENTES CONSULTA EN LA TABLA 'Estancia' EL CAMPO 'montoTotal' MENOS 'montoAdelanto' SI AMBOS SON SERO QUIERE DECIR QUE FALRA EL PAGO, PERO SI EL IDCUENTA ES NULL SIGNIFICA QUE NO HAY PAGO PENDIENTE
    `;
  }

  async generateDashboard(prompt) {
    try {
      console.log('📊 Generando dashboard para:', prompt);
      
      // 1. Analizar el prompt
      const analysis = await this.analyzePrompt(prompt);
      console.log('🔍 Análisis:', analysis);
      
      if (!analysis.needsData) {
        return {
          success: false,
          message: 'No puedo generar un dashboard con esa instrucción. Sé más específico sobre qué datos del hotel quieres ver.'
        };
      }
      
      // 2. Generar SQL
      const sqlQuery = await this.generateDashboardSQL(prompt, analysis);
      console.log('💾 SQL generado:', sqlQuery);
      
      if (!sqlQuery) {
        return {
          success: false,
          message: 'No pude generar una consulta válida. Intenta reformular tu pregunta.'
        };
      }
      
      // 3. Ejecutar consulta
      const data = await this.executeQuery(sqlQuery);
      console.log('📋 Datos obtenidos:', data.length, 'registros');
      
      if (!data || data.length === 0) {
        return {
          success: false,
          message: 'No se encontraron datos para tu consulta. Intenta con otro periodo o filtro.'
        };
      }
      
      // 4. Formatear resultado
      const result = await this.formatResult(data, analysis, prompt);
      console.log('✅ Dashboard generado exitosamente');
      
      return {
        success: true,
        data: result
      };
      
    } catch (error) {
      console.error('❌ Error generando dashboard:', error);
      return {
        success: false,
        message: 'Error al generar el dashboard: ' + error.message
      };
    }
  }

  async analyzePrompt(prompt) {
    const analysisPrompt = `
Eres un asistente de análisis de datos para un hotel. Analiza esta solicitud del dueño del hotel:

"${prompt}"

Determina:
1. ¿Necesita datos de la base de datos? (true/false)
2. ¿Qué tipo de visualización es mejor?
   - "chart": Solo gráfico (para tendencias, comparaciones, proporciones)
   - "table": Solo tabla (para listados detallados, registros específicos)
   - "both": Gráfico + tabla (para análisis completo con detalles)
3. Si es gráfico, ¿qué tipo?
   - "line": Tendencias en el tiempo
   - "bar": Comparaciones entre categorías
   - "pie": Proporciones/distribución
   - "doughnut": Proporciones con estilo dona
4. ¿Qué periodo de tiempo? (day, week, month, year, range, none)
5. ¿Qué métrica principal busca? (ingresos, ocupación, reservas, huéspedes, etc.)

EJEMPLOS:

"Muéstrame los ingresos mensuales del 2025"
→ chart (line), month, ingresos

"Lista de las últimas 10 reservas"
→ table, none, reservas

"Ocupación por tipo de habitación con detalles"
→ both (pie + table), none, ocupación

Responde SOLO este JSON:
{
  "needsData": true/false,
  "visualizationType": "chart/table/both",
  "chartType": "line/bar/pie/doughnut/null",
  "timePeriod": "day/week/month/year/range/none",
  "metric": "descripción breve",
  "includeDetails": true/false
}`;

    const completion = await this.groq.chat.completions.create({
      messages: [{ role: 'user', content: analysisPrompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.1,
      max_tokens: 300
    });

    try {
      const response = completion.choices[0]?.message?.content?.trim();
      const cleaned = response.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleaned);
    } catch (error) {
      console.error('Error parseando análisis:', error);
      return {
        needsData: true,
        visualizationType: 'chart',
        chartType: 'bar',
        timePeriod: 'month',
        metric: 'general',
        includeDetails: false
      };
    }
  }

  async generateDashboardSQL(prompt, analysis) {
    const sqlPrompt = `
Eres un experto en SQL para un sistema de gestión hotelera. Genera UNA consulta SQL limpia y segura.

${this.dbSchema}

SOLICITUD DEL USUARIO: "${prompt}"

ANÁLISIS:
- Visualización: ${analysis.visualizationType}
- Tipo gráfico: ${analysis.chartType || 'N/A'}
- Periodo: ${analysis.timePeriod}
- Métrica: ${analysis.metric}

REGLAS CRÍTICAS:
1. SOLO SELECT permitido (nada de DROP, DELETE, UPDATE, INSERT)
2. NO acceder a tablas Usuario, Empleado o datos sensibles
3. Genera SQL limpio SIN markdown, SIN explicaciones, SIN comentarios
4. Si no puedes generar SQL válido, responde exactamente: NO_SQL_POSSIBLE

REGLAS PARA GRÁFICOS:
- Line/Bar temporal: DATE_FORMAT para agrupar, ORDER BY fecha ASC
- Pie/Doughnut: GROUP BY categoría, ORDER BY value DESC, LIMIT 10
- SIEMPRE usa alias: "label" para etiquetas, "value" para valores

REGLAS PARA TABLAS:
- Incluye todas las columnas relevantes
- Usa nombres descriptivos como alias
- ORDER BY apropiado (fechas DESC, nombres ASC)
- LIMIT razonable (10-50 registros)

FUNCIONES DE FECHA ÚTILES:
- YEAR(CURDATE()): año actual
- MONTH(CURDATE()): mes actual
- CURDATE(): fecha actual
- DATE_SUB(CURDATE(), INTERVAL 7 DAY): hace 7 días
- DATE_FORMAT(fecha, '%Y-%m'): formato año-mes
- DATE_FORMAT(fecha, '%Y-%m-%d'): formato completo

EJEMPLOS ESPECÍFICOS:

1. "Ingresos mensuales del 2025":
SELECT 
  DATE_FORMAT(p.fechaPago, '%Y-%m') as label,
  SUM(p.montoPago) as value
FROM Pago p
WHERE YEAR(p.fechaPago) = 2025
GROUP BY DATE_FORMAT(p.fechaPago, '%Y-%m')
ORDER BY label ASC

2. "Últimas 10 reservas con detalles":
SELECT 
  e.IDEstancia as 'ID',
  CONCAT(h.nombres, ' ', h.apellidos) as 'Huésped',
  e.fechaReserva as 'Fecha Reserva',
  e.fechEntrada as 'Check-In',
  e.fechSalida as 'Check-Out',
  e.montoTotal as 'Total',
  e.estado as 'Estado'
FROM Estancia e
LEFT JOIN EstanciaHuesped eh ON e.IDEstancia = eh.IDEstancia
LEFT JOIN Huesped h ON eh.IDHuesped = h.IDHuesped
ORDER BY e.fechaReserva DESC
LIMIT 10

3. "Ocupación por tipo de habitación":
SELECT 
  th.NombreTipo as label,
  COUNT(DISTINCT h.IDHabitacion) as value
FROM Habitacion h
JOIN TipoHabitacion th ON h.IDTipo = th.IDTipo
JOIN EstadoHabitacion eh ON h.IDEstado = eh.IDEstado
WHERE eh.NombreEstado = 'Ocupada'
GROUP BY th.NombreTipo
ORDER BY value DESC

4. "Procedencia de huéspedes (últimos 6 meses)":
SELECT 
  h.procedencia as label,
  COUNT(DISTINCT h.IDHuesped) as value
FROM Huesped h
JOIN EstanciaHuesped eh ON h.IDHuesped = eh.IDHuesped
JOIN Estancia e ON eh.IDEstancia = e.IDEstancia
WHERE e.fechEntrada >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
GROUP BY h.procedencia
ORDER BY value DESC
LIMIT 10

GENERA EL SQL AHORA:`;

    const completion = await this.groq.chat.completions.create({
      messages: [{ role: 'user', content: sqlPrompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.1,
      max_tokens: 800
    });

    let sqlQuery = completion.choices[0]?.message?.content?.trim();
    
    if (!sqlQuery || sqlQuery === 'NO_SQL_POSSIBLE') {
      return null;
    }
    
    sqlQuery = this.cleanSQLQuery(sqlQuery);
    
    if (this.isValidQuery(sqlQuery)) {
      return sqlQuery;
    }
    
    return null;
  }

  cleanSQLQuery(sqlQuery) {
    sqlQuery = sqlQuery.replace(/```sql\n?/gi, '');
    sqlQuery = sqlQuery.replace(/```\n?/g, '');
    sqlQuery = sqlQuery.trim();
    sqlQuery = sqlQuery.replace(/--.*$/gm, '');
    sqlQuery = sqlQuery.replace(/\/\*[\s\S]*?\*\//g, '');
    return sqlQuery;
  }

  isValidQuery(query) {
    const dangerous = ['DROP', 'DELETE', 'UPDATE', 'INSERT', 'ALTER', 'CREATE', 'TRUNCATE', 'REPLACE', 'GRANT', 'REVOKE'];
    const sensitive = ['Usuario', 'Empleado', 'clave', 'password', 'contrasena'];
    const upperQuery = query.toUpperCase();
    
    if (dangerous.some(word => upperQuery.includes(word))) {
      console.error('⚠️ Consulta rechazada: contiene operaciones peligrosas');
      return false;
    }
    
    if (sensitive.some(word => upperQuery.includes(word.toUpperCase()))) {
      console.error('⚠️ Consulta rechazada: accede a datos sensibles');
      return false;
    }
    
    if (!upperQuery.trim().startsWith('SELECT')) {
      console.error('⚠️ Consulta rechazada: no es SELECT');
      return false;
    }
    
    return true;
  }

  async executeQuery(sqlQuery) {
    try {
      const [rows] = await pool.query(sqlQuery);
      return rows;
    } catch (error) {
      console.error('Error ejecutando query:', error);
      throw new Error('Error consultando la base de datos: ' + error.message);
    }
  }

  async formatResult(data, analysis, prompt) {
    // Convertir todos los valores a strings/números simples
    const cleanData = data.map(row => {
      const cleanRow = {};
      for (const key in row) {
        const value = row[key];
        // Si es objeto, extraer solo el texto o convertir a string
        if (value && typeof value === 'object') {
          cleanRow[key] = value.text || value.toString();
        } else if (value === null || value === undefined) {
          cleanRow[key] = '';
        } else {
          cleanRow[key] = value;
        }
      }
      return cleanRow;
    });

    const formatPrompt = `
Eres un analista de datos de hotel. Formatea estos datos para que el DUEÑO DEL HOTEL los entienda claramente.

DATOS OBTENIDOS:
${JSON.stringify(cleanData.slice(0, 50), null, 2)}
${cleanData.length > 50 ? `\n... y ${cleanData.length - 50} registros más` : ''}

SOLICITUD ORIGINAL: "${prompt}"

TIPO DE VISUALIZACIÓN: ${analysis.visualizationType}

INSTRUCCIONES:

${analysis.visualizationType === 'chart' || analysis.visualizationType === 'both' ? `
PARA EL GRÁFICO, genera:
{
  "chartType": "${analysis.chartType}",
  "title": "Título claro y descriptivo",
  "labels": ["Ene 2025", "Feb 2025", ...], // Etiquetas formateadas y legibles
  "datasets": [{
    "label": "Nombre descriptivo del dato",
    "data": [1250.50, 1890.75, ...], // Valores numéricos
    "backgroundColor": ["#3B82F6", "#10B981", "#8B5CF6", ...] // Colores variados y profesionales
  }],
  "options": {
    "yAxisLabel": "Etiqueta eje Y (ej: Ingresos en Soles)",
    "xAxisLabel": "Etiqueta eje X (ej: Meses)",
    "formatValue": "currency" // o "number" o "percentage"
  }
}
` : ''}

${analysis.visualizationType === 'table' || analysis.visualizationType === 'both' ? `
PARA LA TABLA, genera:
{
  "title": "Título descriptivo de la tabla",
  "columns": ["Columna 1", "Columna 2", ...], // Nombres claros en español
  "rows": [
    {"Columna 1": "valor1", "Columna 2": "valor2", ...},
    ...
  ]
}
` : ''}

GENERA TAMBIÉN:
- "title": Título general del dashboard
- "description": Explicación de QUÉ MUESTRA y POR QUÉ ES IMPORTANTE (2-3 oraciones)
- "metrics": Array de métricas clave [
    {"label": "Nombre métrica", "value": "Valor formateado", "subtitle": "Contexto adicional", "color": "#color"},
    ...
  ] (máximo 4 métricas)
- "insights": Array de 2-4 insights o conclusiones importantes que el dueño debe saber

FORMATO FINAL (JSON limpio sin markdown):
{
  "visualizationType": "${analysis.visualizationType}",
  "title": "...",
  "description": "...",
  "metrics": [...],
  "insights": [...],
  ${analysis.visualizationType === 'chart' ? '"chartData": {...}' : ''}
  ${analysis.visualizationType === 'table' ? '"tableData": {...}' : ''}
  ${analysis.visualizationType === 'both' ? '"chartData": {...}, "tableData": {...}' : ''}
}

REGLAS IMPORTANTES:
- Valores monetarios con S/ y 2 decimales
- Fechas en formato legible (Ene 2025, 15 Nov 2024, etc.)
- Insights deben ser ACCIONABLES y RELEVANTES para el negocio
- Usa lenguaje claro, directo y profesional
- NO uses markdown, SOLO JSON

JSON:`;

    const completion = await this.groq.chat.completions.create({
      messages: [{ role: 'user', content: formatPrompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.3,
      max_tokens: 2000
    });

    try {
      const response = completion.choices[0]?.message?.content?.trim();
      const cleaned = response.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleaned);
    } catch (error) {
      console.error('Error formateando resultado:', error);
      
      // Fallback básico
      const fallback = {
        visualizationType: analysis.visualizationType,
        title: 'Dashboard Generado',
        description: 'Información generada basada en los datos de tu hotel.',
        metrics: [],
        insights: []
      };

      if (analysis.visualizationType === 'chart' || analysis.visualizationType === 'both') {
        fallback.chartData = {
          chartType: analysis.chartType || 'bar',
          title: 'Datos',
          labels: data.map(item => item.label || item.date || 'N/A'),
          datasets: [{
            label: analysis.metric || 'Valor',
            data: data.map(item => parseFloat(item.value) || 0),
            backgroundColor: ['#3B82F6', '#10B981', '#8B5CF6', '#EC4899', '#F59E0B']
          }],
          options: {
            yAxisLabel: 'Valor',
            xAxisLabel: 'Categoría',
            formatValue: 'number'
          }
        };
      }

      if (analysis.visualizationType === 'table' || analysis.visualizationType === 'both') {
        const columns = Object.keys(data[0] || {});
        fallback.tableData = {
          title: 'Datos Detallados',
          columns: columns,
          rows: data
        };
      }

      return fallback;
    }
  }
}

export default new DashboardAIService();
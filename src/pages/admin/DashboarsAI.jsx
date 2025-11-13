// pages/admin/DashboardAI.js
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { 
  Chart as ChartJS, 
  ArcElement, 
  Tooltip, 
  Legend, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  PointElement, 
  LineElement,
  Title
} from 'chart.js';
import { Pie, Bar, Line, Doughnut } from 'react-chartjs-2';
import styles from '@/styles/dashboard.module.css';
import Sidebar from './Menu';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faRobot,
  faChartBar,
  faPaperPlane,
  faSpinner,
  faExclamationTriangle,
  faTrash,
  faLightbulb,
  faTable,
  faChartLine,
  faChartPie,
  faInfoCircle,
} from '@fortawesome/free-solid-svg-icons';

ChartJS.register(
  ArcElement, 
  Tooltip, 
  Legend, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  PointElement, 
  LineElement,
  Title
);

const DashboardLayout = ({ children }) => {
  return (
    <div className={styles.dashboardLayout}>
      <Sidebar />
      <div className={styles.dashboardContent}>
        {children}
      </div>
    </div>
  );
};

const ChartCard = ({ title, children, fullWidth = false, icon }) => {
  return (
    <div className={`${styles.chartCard} ${fullWidth ? styles.fullWidth : ''}`}>
      <div className={styles.chartHeader}>
        {icon && <FontAwesomeIcon icon={icon} className={styles.chartIcon} />}
        <h2>{title}</h2>
      </div>
      <div className={styles.chartWrapper}>
        {children}
      </div>
    </div>
  );
};

// Componente para mostrar métricas clave
const MetricsCard = ({ metrics }) => {
  if (!metrics || metrics.length === 0) return null;

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '1rem',
      marginBottom: '1.5rem'
    }}>
      {metrics.map((metric, index) => (
        <div key={index} style={{
          backgroundColor: '#F9FAFB',
          padding: '1.25rem',
          borderRadius: '0.5rem',
          border: '1px solid #E5E7EB'
        }}>
          <div style={{ 
            fontSize: '0.875rem', 
            color: '#6B7280',
            marginBottom: '0.5rem',
            fontWeight: '500'
          }}>
            {metric.label}
          </div>
          <div style={{ 
            fontSize: '1.75rem', 
            fontWeight: '700',
            color: metric.color || '#111827',
            marginBottom: '0.25rem'
          }}>
            {metric.value}
          </div>
          {metric.subtitle && (
            <div style={{ 
              fontSize: '0.75rem', 
              color: '#9CA3AF'
            }}>
              {metric.subtitle}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// Componente para mostrar tablas de datos
const DataTable = ({ data, title }) => {
  if (!data || !data.columns || !data.rows || data.rows.length === 0) return null;

  // Función para convertir cualquier valor a string seguro
  const formatCellValue = (value) => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'object') {
      // Si es un objeto con propiedad 'text', usar eso
      if (value.text) return String(value.text);
      // Si es una fecha
      if (value instanceof Date) return value.toLocaleDateString('es-PE');
      // Intentar JSON stringify como último recurso
      try {
        return JSON.stringify(value);
      } catch {
        return String(value);
      }
    }
    return String(value);
  };

  const exportToCSV = () => {
    const headers = data.columns.join(';');
    const rows = data.rows.map(row => 
      data.columns.map(col => {
        const value = formatCellValue(row[col]);
        return value.includes(';') ? `"${value}"` : value;
      }).join(';')
    );
    const csv = [headers, ...rows].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${title.replace(/\s+/g, '_')}.csv`;
    link.click();
  };

  return (
    <div style={{ 
      backgroundColor: 'white',
      borderRadius: '0.5rem',
      border: '1px solid #E5E7EB',
      overflow: 'hidden'
    }}>
      <div style={{
        padding: '1rem',
        borderBottom: '1px solid #E5E7EB',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '600' }}>
          <FontAwesomeIcon icon={faTable} style={{ marginRight: '0.5rem', color: '#3B82F6' }} />
          {title}
        </h3>
        <button
          onClick={exportToCSV}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#10B981',
            color: 'white',
            border: 'none',
            borderRadius: '0.375rem',
            fontSize: '0.875rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          📥 Exportar CSV
        </button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ 
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '0.875rem'
        }}>
          <thead style={{ backgroundColor: '#F9FAFB' }}>
            <tr>
              {data.columns.map((col, index) => (
                <th key={index} style={{
                  padding: '0.75rem 1rem',
                  textAlign: 'left',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #E5E7EB'
                }}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
                          {data.rows.map((row, rowIndex) => (
              <tr key={rowIndex} style={{
                backgroundColor: rowIndex % 2 === 0 ? 'white' : '#F9FAFB'
              }}>
                {data.columns.map((col, colIndex) => (
                  <td key={colIndex} style={{
                    padding: '0.75rem 1rem',
                    borderBottom: '1px solid #E5E7EB',
                    color: '#1F2937'
                  }}>
                    {formatCellValue(row[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{
        padding: '0.75rem 1rem',
        backgroundColor: '#F9FAFB',
        borderTop: '1px solid #E5E7EB',
        fontSize: '0.875rem',
        color: '#6B7280'
      }}>
        Total de registros: <strong>{data.rows.length}</strong>
      </div>
    </div>
  );
};



export default function DashboardAI() {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleGenerateChart = async (e) => {
    e.preventDefault();
    
    if (!prompt.trim()) {
      setError('Por favor ingresa una instrucción');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/dashboard-ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: prompt.trim() })
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Error al generar el dashboard');
      }

      setResult(data.data);
      
    } catch (err) {
      console.error('Error:', err);
      setError(err.message || 'Error al generar el dashboard');
    } finally {
      setLoading(false);
    }
  };

  const clearChart = () => {
    setResult(null);
    setPrompt('');
    setError(null);
  };

  const formatValue = (value, format) => {
    if (format === 'currency') {
      return `S/ ${parseFloat(value).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;
    } else if (format === 'percentage') {
      return `${parseFloat(value).toFixed(2)}%`;
    }
    return parseFloat(value).toLocaleString('es-PE');
  };

  const getChartComponent = () => {
    if (!result || !result.chartData) return null;

    const chartData = result.chartData;

    const chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: {
            font: {
              size: 12,
              family: 'inherit'
            },
            padding: 15
          }
        },
        title: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          padding: 12,
          titleFont: {
            size: 14
          },
          bodyFont: {
            size: 13
          },
          callbacks: {
            label: (context) => {
              const format = chartData.options?.formatValue || 'number';
              return `${context.dataset.label}: ${formatValue(context.raw, format)}`;
            }
          }
        }
      }
    };

    if (chartData.chartType === 'line' || chartData.chartType === 'bar') {
      chartOptions.scales = {
        y: {
          beginAtZero: true,
          grid: {
            color: '#f0f0f0'
          },
          title: {
            display: true,
            text: chartData.options?.yAxisLabel || 'Valor',
            font: {
              size: 13,
              weight: '600'
            }
          },
          ticks: {
            callback: (value) => formatValue(value, chartData.options?.formatValue || 'number')
          }
        },
        x: {
          grid: {
            display: false
          },
          title: {
            display: true,
            text: chartData.options?.xAxisLabel || 'Categoría',
            font: {
              size: 13,
              weight: '600'
            }
          }
        }
      };
    }

    const data = {
      labels: chartData.labels,
      datasets: chartData.datasets.map(dataset => ({
        ...dataset,
        borderColor: dataset.backgroundColor,
        borderWidth: chartData.chartType === 'pie' || chartData.chartType === 'doughnut' ? 2 : 1,
        tension: 0.4
      }))
    };

    switch (chartData.chartType) {
      case 'line':
        return <Line data={data} options={chartOptions} />;
      case 'bar':
        return <Bar data={data} options={chartOptions} />;
      case 'pie':
        return <Pie data={data} options={chartOptions} />;
      case 'doughnut':
        return <Doughnut data={data} options={chartOptions} />;
      default:
        return <Bar data={data} options={chartOptions} />;
    }
  };

  const examplePrompts = [
    '📊 Muéstrame los ingresos mensuales del 2025',
    '🏨 Ocupación actual por tipo de habitación',
    '📈 Últimas 10 reservas con detalles',
    '💰 Ingresos de la última semana',
    '🌎 ¿De dónde vienen mis huéspedes?',
    '🛏️ Habitaciones más reservadas',
    '📋 Lista de huéspedes del mes actual',
    '💳 Resumen de pagos pendientes',
  ];

  return (
    <DashboardLayout>
      <div className={styles.dashboardContainer}>
        <div className={styles.dashboardHeader}>
          <h1 className={styles.dashboardTitle}>
            <FontAwesomeIcon icon={faRobot} className={styles.headerIcon} /> 
            Dashboard Inteligente con IA
          </h1>
          <p style={{ color: '#6B7280', fontSize: '0.95rem', marginTop: '0.5rem' }}>
            Pregúntame sobre tu hotel y te mostraré gráficos, tablas y análisis detallados
          </p>
        </div>

        {error && (
          <div className={styles.errorAlert}>
            <FontAwesomeIcon icon={faExclamationTriangle} className={styles.errorIcon} />
            <p>{error}</p>
          </div>
        )}

        <section className={styles.dashboardSection}>
          <div className={styles.chartCard}>
            <form onSubmit={handleGenerateChart}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '0.5rem', 
                  fontWeight: '600',
                  color: '#374151',
                  fontSize: '0.95rem'
                }}>
                  ¿Qué información necesitas de tu hotel?
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ejemplo: Muéstrame una tabla con las últimas reservas y cuánto han pagado"
                  rows="3"
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #D1D5DB',
                    borderRadius: '0.5rem',
                    fontSize: '0.95rem',
                    fontFamily: 'inherit',
                    resize: 'vertical',
                    transition: 'border-color 0.2s',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3B82F6'}
                  onBlur={(e) => e.target.style.borderColor = '#D1D5DB'}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="submit"
                  disabled={loading || !prompt.trim()}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: loading ? '#9CA3AF' : '#3B82F6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.5rem',
                    fontWeight: '600',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.95rem',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (!loading && prompt.trim()) {
                      e.target.style.backgroundColor = '#2563EB';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!loading) {
                      e.target.style.backgroundColor = '#3B82F6';
                    }
                  }}
                >
                  <FontAwesomeIcon icon={loading ? faSpinner : faPaperPlane} spin={loading} />
                  {loading ? 'Generando...' : 'Generar'}
                </button>

                {result && (
                  <button
                    type="button"
                    onClick={clearChart}
                    style={{
                      padding: '0.75rem 1.5rem',
                      backgroundColor: '#EF4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.5rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontSize: '0.95rem',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#DC2626'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#EF4444'}
                  >
                    <FontAwesomeIcon icon={faTrash} />
                    Limpiar
                  </button>
                )}
              </div>
            </form>

            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #E5E7EB' }}>
              <p style={{ 
                fontSize: '0.875rem', 
                color: '#6B7280', 
                marginBottom: '0.75rem',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <FontAwesomeIcon icon={faLightbulb} style={{ color: '#F59E0B' }} />
                Ejemplos de lo que puedes preguntar:
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.5rem' }}>
                {examplePrompts.map((example, index) => (
                  <button
                    key={index}
                    onClick={() => setPrompt(example.replace(/^[^\s]+\s/, ''))}
                    disabled={loading}
                    style={{
                      padding: '0.625rem 0.875rem',
                      backgroundColor: '#F3F4F6',
                      color: '#374151',
                      border: '1px solid #D1D5DB',
                      borderRadius: '0.375rem',
                      fontSize: '0.875rem',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s',
                      textAlign: 'left'
                    }}
                    onMouseEnter={(e) => {
                      if (!loading) {
                        e.target.style.backgroundColor = '#E5E7EB';
                        e.target.style.borderColor = '#9CA3AF';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#F3F4F6';
                      e.target.style.borderColor = '#D1D5DB';
                    }}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {loading && (
          <div className={styles.loadingContainer}>
            <div className={styles.loader}></div>
            <p>Analizando tu solicitud y generando el dashboard...</p>
          </div>
        )}

        {result && !loading && (
          <section className={styles.dashboardSection}>
            <h2 className={styles.sectionTitle}>
              <FontAwesomeIcon 
                icon={result.visualizationType === 'table' ? faTable : faChartBar} 
                className={styles.sectionIcon} 
              /> 
              Resultado: {result.title}
            </h2>

            {result.description && (
              <div style={{
                backgroundColor: '#F9FAFB',
                padding: '0.875rem 1rem',
                borderRadius: '0.5rem',
                marginBottom: '1.5rem',
                border: '1px solid #E5E7EB'
              }}>
                <p style={{ margin: 0, color: '#4B5563', fontSize: '0.9rem' }}>
                  {result.description}
                </p>
              </div>
            )}

            {result.metrics && <MetricsCard metrics={result.metrics} />}

            {result.visualizationType === 'chart' && result.chartData && (
              <ChartCard title={result.chartData.title || 'Gráfico'} icon={faChartLine}>
                {getChartComponent()}
              </ChartCard>
            )}

            {result.visualizationType === 'table' && result.tableData && (
              <DataTable data={result.tableData} title={result.tableData.title || 'Datos'} />
            )}

            {result.visualizationType === 'both' && (
              <>
                {result.chartData && (
                  <ChartCard title={result.chartData.title || 'Gráfico'} icon={faChartPie}>
                    {getChartComponent()}
                  </ChartCard>
                )}
                {result.tableData && (
                  <div style={{ marginTop: '1.5rem' }}>
                    <DataTable data={result.tableData} title={result.tableData.title || 'Detalle de Datos'} />
                  </div>
                )}
              </>
            )}
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
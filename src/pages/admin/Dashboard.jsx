// Archivo pages/dashboard.js
import { useState, useEffect } from 'react';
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
  RadialLinearScale,
  Title
} from 'chart.js';
import { Pie, Bar, Line, Doughnut } from 'react-chartjs-2';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import styles from '@/styles/dashboard.module.css';
import Sidebar from './Menu';

// Importar Font Awesome
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faHotel,
  faChartLine,
  faCreditCard,
  faUsers,
  faDoorOpen,
  faDoorClosed,
  faTools,
  faChartBar,
  faClipboardCheck,
  faMoneyBillWave,
  faPercentage,
  faUserFriends,
  faChartPie,
  faListAlt,
  faExclamationTriangle
} from '@fortawesome/free-solid-svg-icons';

// Registrar componentes de Chart.js
ChartJS.register(
  ArcElement, 
  Tooltip, 
  Legend, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  PointElement, 
  LineElement,
  RadialLinearScale,
  Title
);

const chartColors = {
  primary: ['#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE', '#DBEAFE'],
  secondary: ['#10B981', '#34D399', '#6EE7B7', '#A7F3D0', '#D1FAE5'],
  tertiary: ['#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE', '#EDE9FE'],
  quaternary: ['#EC4899', '#F472B6', '#F9A8D4', '#FBCFE8', '#FCE7F3'],
  accent: ['#F59E0B', '#FBBF24', '#FCD34D', '#FDE68A', '#FEF3C7'],
  neutral: ['#374151', '#4B5563', '#6B7280', '#9CA3AF', '#D1D5DB']
};

const StatCard = ({ title, value, icon, subtitle, trend, color = '#3B82F6', iconBgColor }) => {
  return (
    <div className={styles.statCard}>
      <div className={styles.statContent}>
        <div className={styles.statIconWrapper} style={{ backgroundColor: iconBgColor || `${color}20` }}>
          {icon && <FontAwesomeIcon icon={icon} className={styles.statIcon} style={{ color }} />}
        </div>
        <div className={styles.statInfo}>
          <h3 className={styles.statTitle}>{title}</h3>
          <div className={styles.statValue} style={{ color }}>
            {value}
          </div>
          {subtitle && <p className={styles.statSubtitle}>{subtitle}</p>}
          {trend !== undefined && (
            <div className={`${styles.statTrend} ${trend >= 0 ? styles.positive : styles.negative}`}>
              <FontAwesomeIcon 
                icon={faChartLine} 
                className={`${styles.trendIcon} ${trend >= 0 ? '' : styles.down}`} 
              />
              {Math.abs(trend)}%
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Wrapper para DashboardLayout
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

// Componente para las tarjetas de gráficos refactorizado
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

export default function AdminDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState({
    generalStats: {
      availableRooms: 0,
      occupiedRooms: 0,
      maintenanceRooms: 0,
      totalRooms: 0,
      activeStays: 0,
      totalGuests: 0,
      todayRevenue: 0,
      monthlyRevenue: 0,
      yearlyRevenue: 0,
      currentOccupancyRate: 0
    },
    occupancyData: [],
    monthlyRevenueTrends: [],
    dailyRevenueTrends: [],
    activeStaysTrend: [],
    recentBookings: [],
    roomTypePerformance: [],
    occupancyByDayOfWeek: []
  });
  
  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log("Fetching dashboard data...");
      const response = await fetch('/api/dashboard');
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `Error HTTP: ${response.status}`
        );
      }
      
      const data = await response.json();
      console.log("Dashboard data received:", data);
      
      if (!data.success) {
        throw new Error(data.message || 'Respuesta no exitosa del servidor');
      }
      
      setDashboardData(data.data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.message || 'Error al obtener los datos del dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Cálculo de tendencias de ingresos (comparación con mes anterior)
  const calculateRevenueTrend = () => {
    if (!dashboardData.monthlyRevenueTrends || dashboardData.monthlyRevenueTrends.length < 2) {
      return 0;
    }
    
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    
    const currentMonthData = dashboardData.monthlyRevenueTrends.find(
      item => item.month === currentMonth && item.year === currentYear
    );
    
    const prevMonthData = dashboardData.monthlyRevenueTrends.find(
      item => {
        if (currentMonth === 1) {
          return item.month === 12 && item.year === currentYear - 1;
        }
        return item.month === currentMonth - 1 && item.year === currentYear;
      }
    );
    
    if (!currentMonthData || !prevMonthData || prevMonthData.monthlyRevenue === 0) {
      return 0;
    }
    
    return Math.round((currentMonthData.monthlyRevenue - prevMonthData.monthlyRevenue) / prevMonthData.monthlyRevenue * 100);
  };

  // Preparar datos para el gráfico de tendencias de ingresos mensuales
  const prepareRevenueChartData = () => {
    if (!dashboardData.monthlyRevenueTrends) return { labels: [], datasets: [] };
    
    const grouped = {};
    dashboardData.monthlyRevenueTrends.forEach(item => {
      if (!grouped[item.year]) {
        grouped[item.year] = Array(12).fill(0);
      }
      grouped[item.year][item.month - 1] = item.monthlyRevenue;
    });
    
    const monthNames = [
      'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
      'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
    ];
    
    return {
      labels: monthNames,
      datasets: Object.keys(grouped).map((year, index) => ({
        label: `${year}`,
        data: grouped[year],
        borderColor: index === 0 ? chartColors.primary[0] : chartColors.secondary[0],
        backgroundColor: index === 0 ? `${chartColors.primary[0]}20` : `${chartColors.secondary[0]}20`,
        tension: 0.3,
        fill: true
      }))
    };
  };

  // Preparar datos para el gráfico mejorado de ocupación por tipo de habitación
  const prepareRoomOccupancyData = () => {
    if (!dashboardData.occupancyData) return { labels: [], datasets: [] };
    
    return {
      labels: dashboardData.occupancyData.map(item => item.NombreTipo),
      datasets: [
        {
          label: 'Disponibles',
          data: dashboardData.occupancyData.map(item => item.available),
          backgroundColor: chartColors.secondary[0],
          borderColor: chartColors.secondary[0],
          borderWidth: 1
        },
        {
          label: 'Ocupadas',
          data: dashboardData.occupancyData.map(item => item.occupied),
          backgroundColor: chartColors.quaternary[0],
          borderColor: chartColors.quaternary[0],
          borderWidth: 1
        },
        {
          label: 'Mantenimiento',
          data: dashboardData.occupancyData.map(item => item.maintenance),
          backgroundColor: chartColors.accent[0],
          borderColor: chartColors.accent[0],
          borderWidth: 1
        }
      ]
    };
  };

  // Preparar datos para el gráfico de rendimiento por tipo de habitación
  const prepareRoomPerformanceData = () => {
    if (!dashboardData.roomTypePerformance) return { labels: [], datasets: [] };
    
    return {
      labels: dashboardData.roomTypePerformance.map(item => item.NombreTipo),
      datasets: [
        {
          label: 'Ingresos',
          data: dashboardData.roomTypePerformance.map(item => item.revenue),
          backgroundColor: [
            chartColors.primary[0], 
            chartColors.secondary[0], 
            chartColors.tertiary[0], 
            chartColors.quaternary[0], 
            chartColors.accent[0]
          ],
          borderWidth: 1
        }
      ]
    };
  };

  // Preparar las opciones para gráfico de ocupación
  const roomOccupancyOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        callbacks: {
          footer: (tooltipItems) => {
            if (!dashboardData.occupancyData) return '';
            const index = tooltipItems[0].dataIndex;
            const rate = dashboardData.occupancyData[index]?.occupancyRate || 0;
            return `Tasa de ocupación: ${rate}%`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        title: {
          display: true,
          text: 'Tipo de Habitación'
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#f0f0f0'
        },
        title: {
          display: true,
          text: 'Número de Habitaciones'
        }
      }
    }
  };

  // Datos preparados
  const yearlyRevenueData = prepareRevenueChartData();
  const roomOccupancyData = prepareRoomOccupancyData();
  const roomPerformanceData = prepareRoomPerformanceData();

  return (
    <DashboardLayout>
      <div className={styles.dashboardContainer}>
        <div className={styles.dashboardHeader}>
          <h1 className={styles.dashboardTitle}>
            <FontAwesomeIcon icon={faHotel} className={styles.headerIcon} /> Panel de Administración
          </h1>
        </div>

        {error && (
          <div className={styles.errorAlert}>
            <FontAwesomeIcon icon={faExclamationTriangle} className={styles.errorIcon} />
            <p>{error}</p>
          </div>
        )}
        
        {loading ? (
          <div className={styles.loadingContainer}>
            <div className={styles.loader}></div>
            <p>Cargando datos del dashboard...</p>
          </div>
        ) : (
          <>
            {/* Indicadores clave de rendimiento */}
            <section className={styles.dashboardSection}>
              <h2 className={styles.sectionTitle}>
                <FontAwesomeIcon icon={faChartLine} className={styles.sectionIcon} /> Indicadores Clave
              </h2>
              <div className={styles.statsGrid}>
                <StatCard 
                  title="Tasa de Ocupación" 
                  value={`${dashboardData.generalStats?.currentOccupancyRate || 0}%`} 
                  subtitle="Habitaciones ocupadas"
                  icon={faPercentage}
                  color={chartColors.primary[0]}
                  iconBgColor={`${chartColors.primary[0]}15`}
                />
                
                <StatCard 
                  title="Ingresos Hoy" 
                  value={`$${(dashboardData.generalStats?.todayRevenue || 0).toLocaleString()}`} 
                  subtitle="Total acumulado"
                  icon={faMoneyBillWave}
                  color={chartColors.secondary[0]}
                  iconBgColor={`${chartColors.secondary[0]}15`}
                />
                
                <StatCard 
                  title="Ingresos Mensuales" 
                  value={`$${(dashboardData.generalStats?.monthlyRevenue || 0).toLocaleString()}`} 
                  subtitle="Este mes"
                  trend={calculateRevenueTrend()}
                  icon={faCreditCard}
                  color={chartColors.tertiary[0]}
                  iconBgColor={`${chartColors.tertiary[0]}15`}
                />
                
                <StatCard 
                  title="Estancias Activas" 
                  value={dashboardData.generalStats?.activeStays || 0} 
                  subtitle="En el hotel ahora"
                  icon={faUserFriends}
                  color={chartColors.quaternary[0]}
                  iconBgColor={`${chartColors.quaternary[0]}15`}
                />
              </div>
            </section>
            
            {/* Estado de Habitaciones */}
            <section className={styles.dashboardSection}>
              <h2 className={styles.sectionTitle}>
                <FontAwesomeIcon icon={faHotel} className={styles.sectionIcon} /> Estado de Habitaciones
              </h2>
              <div className={styles.roomStatusSummary}>
                <div className={styles.statusCards}>
                  <StatCard 
                    title="Disponibles" 
                    value={dashboardData.generalStats?.availableRooms || 0} 
                    subtitle={`de ${dashboardData.generalStats?.totalRooms || 0} habitaciones`}
                    icon={faDoorOpen}
                    color={chartColors.secondary[0]}
                    iconBgColor={`${chartColors.secondary[0]}15`}
                  />
                  
                  <StatCard 
                    title="Ocupadas" 
                    value={dashboardData.generalStats?.occupiedRooms || 0} 
                    subtitle={`de ${dashboardData.generalStats?.totalRooms || 0} habitaciones`}
                    icon={faDoorClosed}
                    color={chartColors.quaternary[0]}
                    iconBgColor={`${chartColors.quaternary[0]}15`}
                  />
                  
                  <StatCard 
                    title="Mantenimiento" 
                    value={dashboardData.generalStats?.maintenanceRooms || 0} 
                    subtitle={`de ${dashboardData.generalStats?.totalRooms || 0} habitaciones`}
                    icon={faTools}
                    color={chartColors.accent[0]}
                    iconBgColor={`${chartColors.accent[0]}15`}
                  />
                </div>
                
                {/* Gráfico de ocupación por tipo - Mejorado */}
                <div className={styles.roomTypeOccupancy}>
                  <ChartCard title="Ocupación por Tipo de Habitación" icon={faChartBar}>
                    <Bar 
                      data={roomOccupancyData}
                      options={roomOccupancyOptions}
                    />
                  </ChartCard>
                </div>
              </div>
            </section>
            
            {/* Gráficos principales */}
            <section className={styles.dashboardSection}>
              <h2 className={styles.sectionTitle}>
                <FontAwesomeIcon icon={faMoneyBillWave} className={styles.sectionIcon} /> Datos Financieros
              </h2>
              <div className={styles.chartsContainer}>
                {/* Gráfico de tendencias de ingresos mensuales */}
                <ChartCard title="Tendencia de Ingresos (Comparación Mensual)" icon={faChartLine}>
                  <Line 
                    data={yearlyRevenueData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: {
                        y: {
                          beginAtZero: true,
                          grid: {
                            color: '#f0f0f0'
                          },
                          ticks: {
                            callback: (value) => `$${value.toLocaleString()}`
                          },
                          title: {
                            display: true,
                            text: 'Ingresos ($)'
                          }
                        },
                        x: {
                          grid: {
                            display: false
                          },
                          title: {
                            display: true,
                            text: 'Mes'
                          }
                        }
                      },
                      plugins: {
                        tooltip: {
                          callbacks: {
                            label: (context) => `${context.dataset.label}: $${context.raw.toLocaleString()}`
                          }
                        },
                        legend: {
                          position: 'top',
                        }
                      }
                    }}
                  />
                </ChartCard>
                
                {/* Rendimiento por tipo de habitación - Visualización mejorada */}
                <ChartCard title="Rendimiento por Tipo de Habitación" icon={faChartPie}>
                  <Doughnut
                    data={roomPerformanceData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      cutout: '65%',
                      plugins: {
                        legend: {
                          position: 'right',
                          labels: {
                            boxWidth: 12,
                            padding: 15,
                            font: {
                              size: 11
                            }
                          }
                        },
                        tooltip: {
                          callbacks: {
                            label: (context) => {
                              if (!dashboardData.roomTypePerformance) return '';
                              
                              const index = context.dataIndex;
                              const value = context.dataset.data[index];
                              const label = context.chart.data.labels[index];
                              
                              // Buscar datos adicionales para este tipo
                              const roomData = dashboardData.roomTypePerformance.find(
                                item => item.NombreTipo === label
                              );
                              
                              const bookings = roomData ? roomData.bookings : 0;
                              const avgDuration = roomData ? Math.round(roomData.avgStayDuration * 10) / 10 : 0;
                              
                              return [
                                `${label}: $${value.toLocaleString()}`,
                                `Reservas: ${bookings}`,
                                `Duración media: ${avgDuration} día(s)`
                              ];
                            }
                          }
                        }
                      }
                    }}
                  />
                </ChartCard>
              </div>
            </section>
            
            {/* Sección de estancias activas */}
            <section className={styles.dashboardSection}>
              <h2 className={styles.sectionTitle}>
                <FontAwesomeIcon icon={faUsers} className={styles.sectionIcon} /> Estancias Activas
              </h2>
              {dashboardData.recentBookings && dashboardData.recentBookings.length > 0 ? (
                <div className={styles.recentBookings}>
                  <div className={styles.tableResponsive}>
                    <table className={styles.dataTable}>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Huéspedes</th>
                          <th>Habitaciones</th>
                          <th>Entrada</th>
                          <th>Salida</th>
                          <th>Duración</th>
                          <th>Total Pagado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboardData.recentBookings.map(booking => (
                          <tr key={booking.IDEstancia}>
                            <td>{booking.IDEstancia}</td>
                            <td>
                              <div className={styles.guestInfo}>
                                <span>{booking.guests}</span>
                                <span className={styles.guestCount}>({booking.guestCount})</span>
                              </div>
                            </td>
                            <td>{booking.rooms}</td>
                            <td>{format(new Date(booking.fechEntrada), 'dd MMM yyyy', { locale: es })}</td>
                            <td>{booking.fechSalida ? format(new Date(booking.fechSalida), 'dd MMM yyyy', { locale: es }) : 'En curso'}</td>
                            <td>{booking.stayDuration} día(s)</td>
                            <td className={styles.moneyCell}>${booking.totalPaid ? booking.totalPaid.toLocaleString() : '0'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className={styles.noData}>
                  <p>No hay estancias activas en este momento</p>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
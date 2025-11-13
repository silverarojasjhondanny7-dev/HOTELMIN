// pages/api/room-booked-dates.js
import pool from '@/utils/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Método no permitido' });
  }

  try {
    const { roomId } = req.query;
    
    if (!roomId) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere roomId'
      });
    }

    // Obtener todas las estancias (reservadas y activas) para esta habitación
    const [bookedDates] = await pool.query(`
      SELECT 
        e.fechEntrada,
        e.fechSalida,
        e.estado
      FROM EstanciaHabitacion eh
      JOIN Estancia e ON eh.IDEstancia = e.IDEstancia
      WHERE eh.IDHabitacion = ?
        AND e.estado IN ('Reservada', 'Activa')
        AND e.fechSalida >= CURDATE()
      ORDER BY e.fechEntrada ASC
    `, [roomId]);

    res.status(200).json({
      success: true,
      bookedDates: bookedDates
    });
  } catch (error) {
    console.error('Error fetching booked dates:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener fechas ocupadas',
      error: error.message
    });
  }
}
import pool from '@/utils/db';

const Room = {
  async getAllRooms() {
    try {
      const [rows] = await pool.query(`
        SELECT 
          h.IDHabitacion, 
          h.NumeroHabitacion, 
          h.IDPiso, 
          p.NumeroPiso,
          h.IDTipo, 
          t.NombreTipo, 
          h.IDEstado, 
          e.NombreEstado as Estado, 
          h.Precio,
          t.Descripcion,
          t.Capacidad
        FROM 
          Habitacion h
          JOIN Piso p ON h.IDPiso = p.IDPiso
          JOIN TipoHabitacion t ON h.IDTipo = t.IDTipo
          JOIN EstadoHabitacion e ON h.IDEstado = e.IDEstado
        ORDER BY 
          h.NumeroHabitacion
      `);
      return rows || [];
    } catch (error) {
      console.error('Error en getAllRooms:', error);
      throw error;
    }
  },

  async getRoomsByFloor(floorId) {
    try {
      const [rows] = await pool.query(`
        SELECT 
          h.IDHabitacion, 
          h.NumeroHabitacion, 
          h.IDPiso, 
          p.NumeroPiso,
          h.IDTipo, 
          t.NombreTipo, 
          h.IDEstado, 
          e.NombreEstado as Estado, 
          h.Precio,
          t.Descripcion,
          t.Capacidad
        FROM 
          Habitacion h
          JOIN Piso p ON h.IDPiso = p.IDPiso
          JOIN TipoHabitacion t ON h.IDTipo = t.IDTipo
          JOIN EstadoHabitacion e ON h.IDEstado = e.IDEstado
        WHERE 
          h.IDPiso = ?
        ORDER BY 
          h.NumeroHabitacion
      `, [floorId]);
      return rows || [];
    } catch (error) {
      console.error('Error en getRoomsByFloor:', error);
      throw error;
    }
  },

  async getRoomById(id) {
    try {
      // Obtener datos básicos de la habitación
      const [roomRows] = await pool.query(`
        SELECT 
          h.IDHabitacion, 
          h.NumeroHabitacion, 
          h.IDPiso, 
          p.NumeroPiso,
          h.IDTipo, 
          t.NombreTipo, 
          h.IDEstado, 
          e.NombreEstado as Estado, 
          h.Precio,
          t.Descripcion,
          t.Capacidad
        FROM 
          Habitacion h
          JOIN Piso p ON h.IDPiso = p.IDPiso
          JOIN TipoHabitacion t ON h.IDTipo = t.IDTipo
          JOIN EstadoHabitacion e ON h.IDEstado = e.IDEstado
        WHERE 
          h.IDHabitacion = ?
      `, [id]);

      if (roomRows.length === 0) {
        return null;
      }

      const room = roomRows[0];

      // Si la habitación está ocupada, obtener datos de estancia
      if (room.Estado === 'Ocupada') {
        // Obtener la estancia activa de esta habitación
        const [estanciaRows] = await pool.query(`
          SELECT 
            e.IDEstancia,
            e.tipoEstancia,
            e.fechEntrada,
            e.fechSalida,
            e.estado as EstadoEstancia,
            e.montoTotal,
            e.montoAdelanto,
            e.observaciones
          FROM 
            Estancia e
            JOIN EstanciaHabitacion eh ON e.IDEstancia = eh.IDEstancia
          WHERE 
            eh.IDHabitacion = ? 
            AND e.estado IN ('Activa', 'Reservada')
          ORDER BY 
            e.fechEntrada DESC
          LIMIT 1
        `, [id]);

        if (estanciaRows.length > 0) {
          const estancia = estanciaRows[0];
          
          // Obtener huéspedes de esta estancia
          const [huespedRows] = await pool.query(`
            SELECT 
              h.IDHuesped,
              h.tipoDocumento,
              h.nombres,
              h.apellidos,
              h.procedencia,
              h.telefono,
              h.email
            FROM 
              Huesped h
              JOIN EstanciaHuesped eh ON h.IDHuesped = eh.IDHuesped
            WHERE 
              eh.IDEstancia = ?
          `, [estancia.IDEstancia]);

          estancia.huespedes = huespedRows;
          room.estancia = estancia;
        }
      }

      // Obtener servicios asociados a la habitación
      const [servicioRows] = await pool.query(`
        SELECT 
          descripcion,
          costo
        FROM 
          Servicio
        WHERE 
          IDHabitacion = ?
      `, [id]);

      if (servicioRows.length > 0) {
        room.servicios = servicioRows;
      }

      return room;
    } catch (error) {
      console.error('Error en getRoomById:', error);
      throw error;
    }
  },

  async addRoom(roomData) {
    try {
      // Obtener el IDEstado correspondiente al nombre del estado
      let IDEstado;
      if (roomData.Estado) {
        const [estadoResult] = await pool.query(
          'SELECT IDEstado FROM EstadoHabitacion WHERE NombreEstado = ?',
          [roomData.Estado]
        );
        
        if (estadoResult.length === 0) {
          throw new Error('Estado de habitación no válido');
        }
        
        IDEstado = estadoResult[0].IDEstado;
      } else {
        // Valor por defecto: Disponible
        const [defaultEstado] = await pool.query(
          'SELECT IDEstado FROM EstadoHabitacion WHERE NombreEstado = "Disponible" LIMIT 1'
        );
        IDEstado = defaultEstado[0].IDEstado;
      }

      // Verificar si ya existe una habitación con ese número en ese piso
      const [existingRoom] = await pool.query(
        'SELECT IDHabitacion FROM Habitacion WHERE NumeroHabitacion = ? AND IDPiso = ?',
        [roomData.NumeroHabitacion, roomData.IDPiso]
      );

      if (existingRoom.length > 0) {
        throw new Error('Ya existe una habitación con ese número en este piso');
      }

      const [result] = await pool.query(
        'INSERT INTO Habitacion (NumeroHabitacion, IDPiso, IDTipo, IDEstado, Precio) VALUES (?, ?, ?, ?, ?)',
        [
          roomData.NumeroHabitacion,
          roomData.IDPiso,
          roomData.IDTipo,
          IDEstado,
          roomData.Precio
        ]
      );

      return {
        success: true,
        room: {
          IDHabitacion: result.insertId,
          NumeroHabitacion: roomData.NumeroHabitacion,
          IDPiso: roomData.IDPiso,
          IDTipo: roomData.IDTipo,
          IDEstado: IDEstado,
          Estado: roomData.Estado || 'Disponible',
          Precio: roomData.Precio
        }
      };
    } catch (error) {
      console.error('Error en addRoom:', error);
      throw error;
    }
  },

  async updateRoom(id, roomData) {
    try {
      // Verificar si la habitación existe
      const [roomCheck] = await pool.query(
        'SELECT IDHabitacion FROM Habitacion WHERE IDHabitacion = ?',
        [id]
      );

      if (roomCheck.length === 0) {
        return { success: false, message: 'Habitación no encontrada' };
      }

      // Obtener los datos actuales de la habitación
      const [currentRoomData] = await pool.query(
        'SELECT IDPiso FROM Habitacion WHERE IDHabitacion = ?',
        [id]
      );
      
      const IDPiso = roomData.IDPiso || currentRoomData[0].IDPiso;

      // Verificar si ya existe otra habitación con ese número en ese piso
      const [existingRoom] = await pool.query(
        'SELECT IDHabitacion FROM Habitacion WHERE NumeroHabitacion = ? AND IDPiso = ? AND IDHabitacion != ?',
        [roomData.NumeroHabitacion, IDPiso, id]
      );

      if (existingRoom.length > 0) {
        throw new Error('Ya existe una habitación con ese número en este piso');
      }

      // Obtener el IDEstado correspondiente al nombre del estado
      let IDEstado;
      if (roomData.Estado) {
        const [estadoResult] = await pool.query(
          'SELECT IDEstado FROM EstadoHabitacion WHERE NombreEstado = ?',
          [roomData.Estado]
        );
        
        if (estadoResult.length === 0) {
          throw new Error('Estado de habitación no válido');
        }
        
        IDEstado = estadoResult[0].IDEstado;
      }

      // Construir la consulta SQL dinámica
      let updateQuery = 'UPDATE Habitacion SET ';
      const updateParams = [];
      
      if (roomData.NumeroHabitacion !== undefined) {
        updateQuery += 'NumeroHabitacion = ?, ';
        updateParams.push(roomData.NumeroHabitacion);
      }
      
      if (roomData.IDTipo !== undefined) {
        updateQuery += 'IDTipo = ?, ';
        updateParams.push(roomData.IDTipo);
      }
      
      if (IDEstado !== undefined) {
        updateQuery += 'IDEstado = ?, ';
        updateParams.push(IDEstado);
      }
      
      if (roomData.Precio !== undefined) {
        updateQuery += 'Precio = ?, ';
        updateParams.push(roomData.Precio);
      }
      
      // Quitar la última coma y espacio
      updateQuery = updateQuery.slice(0, -2);
      
      // Agregar la condición WHERE
      updateQuery += ' WHERE IDHabitacion = ?';
      updateParams.push(id);

      await pool.query(updateQuery, updateParams);

      // Obtener los datos actualizados de la habitación
      const updatedRoom = await this.getRoomById(id);

      return {
        success: true,
        message: 'Habitación actualizada con éxito',
        room: updatedRoom
      };
    } catch (error) {
      console.error('Error en updateRoom:', error);
      throw error;
    }
  },

  async deleteRoom(id) {
    try {
      // Verificar si hay estancias relacionadas con esta habitación
      const [estanciaCheck] = await pool.query(
        'SELECT IDEstancia FROM EstanciaHabitacion WHERE IDHabitacion = ? LIMIT 1',
        [id]
      );

      if (estanciaCheck.length > 0) {
        throw new Error('No se puede eliminar la habitación porque tiene estancias asignadas');
      }

      const [result] = await pool.query(
        'DELETE FROM Habitacion WHERE IDHabitacion = ?',
        [id]
      );

      return { success: result.affectedRows > 0 };
    } catch (error) {
      console.error('Error en deleteRoom:', error);
      throw error;
    }
  }
};

export default Room;
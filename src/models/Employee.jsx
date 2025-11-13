import pool from '@/utils/db';
import bcrypt from 'bcryptjs';

const Employee = {
  async getAllEmployees() {
    const [rows] = await pool.query(`
      SELECT e.IDEmpleado, e.nombre, e.apellido, e.telefono, e.email,
      u.estado, u.IDUsuario, u.IDRol, r.nombreRol
      FROM Empleado e
      JOIN Usuario u ON e.IDUsuario = u.IDUsuario
      JOIN Rol r ON u.IDRol = r.IDRol
      ORDER BY e.nombre ASC
    `);
    return rows;
  },
  
  async getEmployeeById(id) {
    const [rows] = await pool.query(`
      SELECT e.IDEmpleado, e.nombre, e.apellido, e.telefono, e.email,
      u.estado, u.IDUsuario, u.Usuario, u.IDRol, r.nombreRol
      FROM Empleado e
      JOIN Usuario u ON e.IDUsuario = u.IDUsuario
      JOIN Rol r ON u.IDRol = r.IDRol
      WHERE e.IDEmpleado = ?
    `, [id]);
    return rows[0];
  },

  async updateEmployee(id, employee) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Validar el rol
      if (employee.IDRol) {
        const [roleCheck] = await connection.query(
          'SELECT IDRol FROM Rol WHERE IDRol = ?',
          [employee.IDRol]
        );

        if (roleCheck.length === 0) {
          throw new Error('Rol no válido');
        }
      }

      // Obtener los datos de empleado y usuario
      const [employeeDetails] = await connection.query(
        'SELECT IDUsuario FROM Empleado WHERE IDEmpleado = ?',
        [id]
      );

      if (employeeDetails.length === 0) {
        throw new Error('Empleado no encontrado');
      }

      const userId = employeeDetails[0].IDUsuario;

      // Actualizar información del empleado
      await connection.query(
        'UPDATE Empleado SET nombre = ?, apellido = ?, telefono = ?, email = ? WHERE IDEmpleado = ?',
        [employee.nombre, employee.apellido, employee.telefono, employee.email, id]
      );

      // Preparar actualización del usuario
      const userUpdateFields = [];
      const userUpdateValues = [];

      // Control explícito de actualización de rol
      if (employee.IDRol !== undefined) {
        userUpdateFields.push('IDRol = ?');
        userUpdateValues.push(employee.IDRol);
      }

      if (employee.estado !== undefined) {
        userUpdateFields.push('estado = ?');
        userUpdateValues.push(employee.estado);
      }

      // Gestionar actualización de contraseña
      if (employee.clave) {
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(employee.clave, saltRounds);
        userUpdateFields.push('clave = ?');
        userUpdateValues.push(hashedPassword);
      }

      // Actualizar usuario si hay campos para actualizar
      if (userUpdateFields.length > 0) {
        userUpdateValues.push(userId);
    
        await connection.query(
          `UPDATE Usuario SET ${userUpdateFields.join(', ')} WHERE IDUsuario = ?`,
          userUpdateValues
        );
      }

      await connection.commit();
      return { 
        success: true, 
        mensaje: 'Empleado actualizado con éxito',
        userId,
        role: employee.IDRol // Devolver el rol actualizado
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async toggleEmployeeStatus(userId, status) {
    const [result] = await pool.query(
      'UPDATE Usuario SET estado = ? WHERE IDUsuario = ?',
      [status, userId]
    );
    return result.affectedRows > 0;
  },

  async addEmployee(employee) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Validar el rol ingresado
      const [roleCheck] = await connection.query(
        'SELECT IDRol FROM Rol WHERE IDRol = ?',
        [employee.IDRol]
      );

      if (roleCheck.length === 0) {
        throw new Error('Rol inválido');
      }

      // Hashear la contraseña
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(employee.clave, saltRounds);

      // Insertar usuario
      const [userResult] = await connection.query(
        `INSERT INTO Usuario (Usuario, clave, estado, IDRol) VALUES (?, ?, ?, ?)`,
        [employee.usuario, hashedPassword, true, employee.IDRol]
      );

      const userId = userResult.insertId;

      // Insertar empleado
      const [employeeResult] = await connection.query(
        `INSERT INTO Empleado (nombre, apellido, telefono, email, IDUsuario) VALUES (?, ?, ?, ?, ?)`,
        [employee.nombre, employee.apellido, employee.telefono, employee.email, userId]
      );

      await connection.commit();
      return { 
        success: true,
        empleado: { 
          ...employee,
          IDEmpleado: employeeResult.insertId, 
          IDUsuario: userId 
        } 
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
};

export default Employee;
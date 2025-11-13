import Employee from '@/models/Employee';
import validator from 'validator';

const employeeController = {
  // Obtener todos los empleados
  async getEmployees(req, res) {
    try {
      const employees = await Employee.getAllEmployees();
      res.status(200).json({ success: true, employees });
    } catch (error) {
      console.error('Error fetching employees:', error);
      res.status(500).json({ 
        success: false,
        message: 'Error del servidor', 
        error: error.message 
      });
    }
  },

  // Obtener un empleado por ID
  async getEmployeeById(req, res) {
    const { id } = req.query;

    try {
      const employee = await Employee.getEmployeeById(id);

      if (!employee) {
        return res.status(404).json({ 
          success: false,
          message: 'Empleado no encontrado' 
        });
      }

      res.status(200).json({ 
        success: true,
        employee 
      });
    } catch (error) {
      console.error('Error fetching employee:', error);
      res.status(500).json({ 
        success: false,
        message: 'Error del servidor', 
        error: error.message 
      });
    }
  },

  // Actualizar un empleado existente
  async updateEmployee(req, res) {
    const { id } = req.query;
    const employeeData = req.body;

    try {
      // Validar datos de entrada
      const validationError = validateEmployeeData(employeeData, false);
      if (validationError) {
        return res.status(400).json({ 
          success: false,
          message: validationError 
        });
      }

      // Realizar la actualización
      const result = await Employee.updateEmployee(id, employeeData);

      if (result.success) {
        res.status(200).json({ 
          success: true,
          message: 'Empleado actualizado exitosamente',
          userId: result.userId,
          role: result.role
        });
      } else {
        res.status(404).json({ 
          success: false,
          message: 'Empleado no encontrado' 
        });
      }
    } catch (error) {
      console.error('Error updating employee:', error);
      
      // Manejo específico de errores
      if (error.message.includes('Invalid role')) {
        return res.status(400).json({ 
          success: false,
          message: 'Rol de empleado inválido' 
        });
      }

      if (error.message.includes('Duplicate entry')) {
        return res.status(409).json({ 
          success: false,
          message: 'El correo ya está en uso' 
        });
      }

      res.status(500).json({ 
        success: false,
        message: 'Error del servidor', 
        error: error.message 
      });
    }
  },

  // Cambiar el estado de un empleado (activar/desactivar)
  async toggleStatus(req, res) {
    const { userId, status } = req.body;

    try {
      const updated = await Employee.toggleEmployeeStatus(userId, status);

      if (updated) {
        res.status(200).json({ 
          success: true,
          message: 'Estado del empleado actualizado exitosamente' 
        });
      } else {
        res.status(404).json({ 
          success: false,
          message: 'Usuario no encontrado' 
        });
      }
    } catch (error) {
      console.error('Error updating employee status:', error);
      res.status(500).json({ 
        success: false,
        message: 'Error del servidor', 
        error: error.message 
      });
    }
  },

  // Agregar un nuevo empleado
  async addEmployee(req, res) {
    const employeeData = req.body;

    try {
      // Validar datos de entrada
      const validationError = validateEmployeeData(employeeData, true);
      if (validationError) {
        return res.status(400).json({ 
          success: false,
          message: validationError 
        });
      }

      const result = await Employee.addEmployee(employeeData);
      
      const employee = {
        ...result.empleado,
        estado: true,
        nombreRol: result.empleado.IDRol === 1 ? 'Administrador' : 'Recepcionista'
      };
      
      res.status(201).json({ 
        success: true,
        employee
      });
    } catch (error) {
      console.error('Error adding employee:', error);
      
      if (error.message.includes('Duplicate entry')) {
        return res.status(409).json({ 
          success: false,
          message: 'El nombre de usuario o correo ya existe' 
        });
      }

      res.status(500).json({ 
        success: false,
        message: 'Error del servidor', 
        error: error.message 
      });
    }
  }
};

// Función de validación de datos del empleado
function validateEmployeeData(data, isNewEmployee) {
  if (isNewEmployee) {
    if (!data.nombre || !data.apellido) {
      return 'Nombre y apellido son obligatorios';
    }

    if (!data.usuario) {
      return 'Nombre de usuario es obligatorio';
    }
  }
  if (data.nombre && data.nombre.trim() === '') {
    return 'El nombre no puede estar vacío';
  }

  if (data.apellido && data.apellido.trim() === '') {
    return 'El apellido no puede estar vacío';
  }

  if (data.telefono) {
    if (!validator.isNumeric(data.telefono)) {
      return 'El teléfono debe contener solo números';
    }
  }

  if (data.email) {
    if (!validator.isEmail(data.email)) {
      return 'Correo electrónico inválido';
    }
  }

  // Validar rol
  if (data.IDRol !== undefined) {
    const validRoles = [1, 2]; 
    const roleAsNumber = Number(data.IDRol);
    
    if (!validRoles.includes(roleAsNumber)) {
      return 'Rol inválido';
    }
  }

  // Validar contraseña
  if (data.clave && data.clave.length < 8) {
    return 'La contraseña debe tener al menos 8 caracteres';
  }

  return null; // Sin errores
}

export default employeeController;
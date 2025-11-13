import employeeController from '@/controllers/employeeController';

export default function handler(req, res) {
  if (req.method === 'GET') {
    if (req.query.id) {
      return employeeController.getEmployeeById(req, res);
    }
    return employeeController.getEmployees(req, res);
  }
  if (req.method === 'POST') {
    return employeeController.addEmployee(req, res);
  }
  if (req.method === 'PUT') {
    return employeeController.updateEmployee(req, res);
  }
  if (req.method === 'PATCH') {
    return employeeController.toggleStatus(req, res);
  }
  res.status(405).json({ message: 'Método no permitido' });
}
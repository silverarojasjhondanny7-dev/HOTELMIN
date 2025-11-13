import Product from '@/models/Product';
import validator from 'validator';

const productController = {
  // Obtener todos los productos
  async getProducts(req, res) {
    try {
      const products = await Product.getAllProducts();
      res.status(200).json({ success: true, products });
    } catch (error) {
      console.error('Error fetching products:', error);
      res.status(500).json({ 
        success: false,
        message: 'Error del servidor', 
        error: error.message 
      });
    }
  },

  // Obtener un producto por ID
  async getProductById(req, res) {
    const { id } = req.query;

    try {
      const product = await Product.getProductById(id);

      if (!product) {
        return res.status(404).json({ 
          success: false,
          message: 'Producto no encontrado' 
        });
      }

      res.status(200).json({ 
        success: true,
        product 
      });
    } catch (error) {
      console.error('Error fetching product:', error);
      res.status(500).json({ 
        success: false,
        message: 'Error del servidor', 
        error: error.message 
      });
    }
  },

  // Actualizar un producto existente
  async updateProduct(req, res) {
    const { id } = req.query;
    const productData = req.body;

    try {
      // Validar datos de entrada
      const validationError = validateProductData(productData, false);
      if (validationError) {
        return res.status(400).json({ 
          success: false,
          message: validationError 
        });
      }

      // Realizar la actualización
      const result = await Product.updateProduct(id, productData);

      if (result.success) {
        res.status(200).json({ 
          success: true,
          message: 'Producto actualizado exitosamente'
        });
      } else {
        res.status(404).json({ 
          success: false,
          message: 'Producto no encontrado' 
        });
      }
    } catch (error) {
      console.error('Error updating product:', error);
      
      // Manejo específico de errores
      if (error.message.includes('Duplicate entry')) {
        return res.status(409).json({ 
          success: false,
          message: 'El nombre del producto ya existe' 
        });
      }

      res.status(500).json({ 
        success: false,
        message: 'Error del servidor', 
        error: error.message 
      });
    }
  },

  // Cambiar el estado de un producto (activar/desactivar mediante cantidad)
  async toggleStatus(req, res) {
    const { productId, cantidad } = req.body;

    try {
      const updated = await Product.updateProductQuantity(productId, cantidad);

      if (updated) {
        res.status(200).json({ 
          success: true,
          message: 'Estado del producto actualizado exitosamente' 
        });
      } else {
        res.status(404).json({ 
          success: false,
          message: 'Producto no encontrado' 
        });
      }
    } catch (error) {
      console.error('Error updating product status:', error);
      res.status(500).json({ 
        success: false,
        message: 'Error del servidor', 
        error: error.message 
      });
    }
  },

  // Agregar un nuevo producto
  async addProduct(req, res) {
    const productData = req.body;

    try {
      // Validar datos de entrada
      const validationError = validateProductData(productData, true);
      if (validationError) {
        return res.status(400).json({ 
          success: false,
          message: validationError 
        });
      }

      const result = await Product.addProduct(productData);
      
      res.status(201).json({ 
        success: true,
        product: result.product
      });
    } catch (error) {
      console.error('Error adding product:', error);
      
      if (error.message.includes('Duplicate entry')) {
        return res.status(409).json({ 
          success: false,
          message: 'El nombre del producto ya existe' 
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

// Función de validación de datos del producto
function validateProductData(data, isNewProduct) {
  if (isNewProduct) {
    if (!data.nomProducto || data.nomProducto.trim() === '') {
      return 'El nombre del producto es obligatorio';
    }

    if (!data.precio || data.precio <= 0) {
      return 'El precio debe ser mayor a 0';
    }

    if (data.cantidad === undefined || data.cantidad < 0) {
      return 'La cantidad no puede ser negativa';
    }
  }

  // Validaciones para actualización
  if (data.nomProducto !== undefined && data.nomProducto.trim() === '') {
    return 'El nombre del producto no puede estar vacío';
  }

  if (data.precio !== undefined && data.precio <= 0) {
    return 'El precio debe ser mayor a 0';
  }

  if (data.cantidad !== undefined && data.cantidad < 0) {
    return 'La cantidad no puede ser negativa';
  }

  // Validar que el precio sea un número válido
  if (data.precio !== undefined && !validator.isNumeric(data.precio.toString())) {
    return 'El precio debe ser un número válido';
  }

  // Validar que la cantidad sea un número entero
  if (data.cantidad !== undefined && !Number.isInteger(Number(data.cantidad))) {
    return 'La cantidad debe ser un número entero';
  }

  return null; // Sin errores
}

export default productController;
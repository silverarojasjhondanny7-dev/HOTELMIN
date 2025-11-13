import Sale from '@/models/Venta';
import Product from '@/models/Product';

const salesController = {
  // Obtener todas las ventas
  async getSales(req, res) {
    try {
      const sales = await Sale.getAllSales();
      res.status(200).json({ success: true, sales });
    } catch (error) {
      console.error('Error fetching sales:', error);
      res.status(500).json({ 
        success: false,
        message: 'Error del servidor', 
        error: error.message 
      });
    }
  },

  // Procesar nueva venta
  async processSale(req, res) {
    const { items, IDUsuario } = req.body;

    try {
      // Validar datos de entrada
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ 
          success: false,
          message: 'No se proporcionaron productos para la venta' 
        });
      }

      if (!IDUsuario) {
        return res.status(400).json({ 
          success: false,
          message: 'ID de usuario requerido' 
        });
      }

      // Procesar cada producto en la venta
      const salePromises = items.map(async (item) => {
        // Validar stock disponible
        const product = await Product.getProductById(item.IDProducto);
        if (!product) {
          throw new Error(`Producto con ID ${item.IDProducto} no encontrado`);
        }

        if (product.cantidad < item.cantidad) {
          throw new Error(`Stock insuficiente para ${product.nomProducto}`);
        }

        // Calcular total
        const totalVenta = item.precio * item.cantidad;

        // Crear registro de venta
        const saleData = {
          IDProducto: item.IDProducto,
          cantidadVendida: item.cantidad,
          totalVenta: totalVenta,
          montoPagado: totalVenta,
          IDUsuario: IDUsuario
        };

        const sale = await Sale.createSale(saleData);

        // Reducir stock del producto
        await Product.reduceStock(item.IDProducto, item.cantidad);

        return sale;
      });

      // Ejecutar todas las ventas
      const sales = await Promise.all(salePromises);

      res.status(201).json({ 
        success: true,
        message: 'Venta procesada exitosamente',
        sales: sales
      });

    } catch (error) {
      console.error('Error processing sale:', error);
      res.status(500).json({ 
        success: false,
        message: error.message || 'Error del servidor'
      });
    }
  }
};

export default salesController;
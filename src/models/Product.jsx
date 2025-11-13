import pool from '@/utils/db';

const Product = {
  // Obtener todos los productos
  async getAllProducts() {
    const [rows] = await pool.query(`
      SELECT IDProducto, nomProducto, precio, cantidad
      FROM Producto
      ORDER BY nomProducto ASC
    `);
    return rows;
  },
  
  // Obtener producto por ID
  async getProductById(id) {
    const [rows] = await pool.query(`
      SELECT IDProducto, nomProducto, precio, cantidad
      FROM Producto
      WHERE IDProducto = ?
    `, [id]);
    return rows[0];
  },

  // Actualizar producto
  async updateProduct(id, product) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Verificar si el producto existe
      const [existingProduct] = await connection.query(
        'SELECT IDProducto FROM Producto WHERE IDProducto = ?',
        [id]
      );

      if (existingProduct.length === 0) {
        throw new Error('Producto no encontrado');
      }

      // Construir la query de actualización dinámicamente
      const updateFields = [];
      const updateValues = [];

      if (product.nomProducto !== undefined) {
        updateFields.push('nomProducto = ?');
        updateValues.push(product.nomProducto);
      }

      if (product.precio !== undefined) {
        updateFields.push('precio = ?');
        updateValues.push(product.precio);
      }

      if (product.cantidad !== undefined) {
        updateFields.push('cantidad = ?');
        updateValues.push(product.cantidad);
      }

      if (updateFields.length === 0) {
        throw new Error('No hay campos para actualizar');
      }

      updateValues.push(id);

      // Actualizar el producto
      const [result] = await connection.query(
        `UPDATE Producto SET ${updateFields.join(', ')} WHERE IDProducto = ?`,
        updateValues
      );

      await connection.commit();
      return { 
        success: true, 
        message: 'Producto actualizado con éxito'
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  // Actualizar solo la cantidad del producto (para activar/desactivar)
  async updateProductQuantity(productId, cantidad) {
    const [result] = await pool.query(
      'UPDATE Producto SET cantidad = ? WHERE IDProducto = ?',
      [cantidad, productId]
    );
    return result.affectedRows > 0;
  },

  // Agregar nuevo producto
  async addProduct(product) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Verificar si ya existe un producto con ese nombre
      const [existingProduct] = await connection.query(
        'SELECT IDProducto FROM Producto WHERE nomProducto = ?',
        [product.nomProducto]
      );

      if (existingProduct.length > 0) {
        throw new Error('Ya existe un producto con ese nombre');
      }

      // Insertar el nuevo producto
      const [result] = await connection.query(
        `INSERT INTO Producto (nomProducto, precio, cantidad) VALUES (?, ?, ?)`,
        [product.nomProducto, product.precio, product.cantidad]
      );

      await connection.commit();
      return { 
        success: true,
        product: { 
          IDProducto: result.insertId,
          nomProducto: product.nomProducto,
          precio: product.precio,
          cantidad: product.cantidad
        } 
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  // Reducir stock de producto (para cuando se realice una venta)
  async reduceStock(productId, cantidad) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Verificar stock actual
      const [product] = await connection.query(
        'SELECT cantidad FROM Producto WHERE IDProducto = ?',
        [productId]
      );

      if (product.length === 0) {
        throw new Error('Producto no encontrado');
      }

      if (product[0].cantidad < cantidad) {
        throw new Error('Stock insuficiente');
      }

      // Reducir stock
      await connection.query(
        'UPDATE Producto SET cantidad = cantidad - ? WHERE IDProducto = ?',
        [cantidad, productId]
      );

      await connection.commit();
      return { success: true };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
};

export default Product;
import { Router } from "express";
import { rateLimit } from "../../middleware/rateLimit.ts";
import { categoriesController } from "../../controllers/productsController/categoriesController.ts";
import { productController } from "../../controllers/productsController/productController.ts";

const productRouter = Router()

const categoryController = new categoriesController()
const goodsController = new productController()

productRouter.get('/categories', rateLimit({keyPrefix:'getCategories', limit:30, windowSec: 60}), categoryController.getCategories)
productRouter.post('/categories',rateLimit({keyPrefix:'createCategories',limit:30, windowSec: 60}), categoryController.createCategories)

productRouter.get('/products', rateLimit({keyPrefix:'getProducts', limit:40, windowSec:60}), goodsController.getProducts)
productRouter.post('/product', rateLimit({keyPrefix:'createProduct', limit:20, windowSec:60}), goodsController.createProduct)
productRouter.put('/product', rateLimit({keyPrefix:'updateProduct', limit:20, windowSec:60}), goodsController.updateProduct)
productRouter.delete('/product', rateLimit({keyPrefix:'deleteProduct', limit: 20, windowSec: 60}), goodsController.deleteProduct)

export default productRouter
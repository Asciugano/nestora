import { Router } from "express";
import {
  createProperty,
  deleteProperty,
  getPropertyById,
  updateProperty,
} from "../controllers/properties.controller";
import { requiredAuth } from "../middlewares/auth.middleware";

const router: Router = Router();

router.get("/:id", getPropertyById);
router.post("/", requiredAuth, createProperty);
router.put("/:id", requiredAuth, updateProperty);
router.delete("/:id", requiredAuth, deleteProperty);

export default router;

import { Router } from "express";
import {
  createProperty,
  deleteProperty,
  getProperties,
  getPropertyById,
  getUserProperties,
  updateProperty,
} from "../controllers/properties.controller";
import { requiredAuth } from "../middlewares/auth.middleware";

const router: Router = Router();

router.post("/", requiredAuth, createProperty);

router.get("/", getProperties);
router.get("/user/:id", requiredAuth, getUserProperties);
router.get("/:id", getPropertyById);

router.put("/:id", requiredAuth, updateProperty);
router.delete("/:id", requiredAuth, deleteProperty);

export default router;

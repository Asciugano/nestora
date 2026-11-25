import { Router } from "express";
import {
  completeImageUpload,
  createImageUploadUrl,
  createProperty,
  deleteProperty,
  deletePropertyImage,
  getProperties,
  getPropertyById,
  getPropertyImages,
  getPropertyImageUrl,
  getUserProperties,
  updateProperty,
} from "../controllers/properties.controller";
import { requiredAuth } from "../middlewares/auth.middleware";

const router: Router = Router();

router.post(
  "/:propertyId/images/upload-url",
  requiredAuth,
  createImageUploadUrl,
);
router.post("/:propertyId/images/complete", requiredAuth, completeImageUpload);

router.get("/:propertyId/images", getPropertyImages);
router.get("/:propertyId/:imageId/url", getPropertyImageUrl);

router.delete(
  "/:propertyId/images/:imageId",
  requiredAuth,
  deletePropertyImage,
);

router.post("/", requiredAuth, createProperty);

router.get("/", getProperties);
router.get("/user/:id", requiredAuth, getUserProperties);
router.get("/:id", getPropertyById);

router.put("/:id", requiredAuth, updateProperty);
router.delete("/:id", requiredAuth, deleteProperty);

export default router;

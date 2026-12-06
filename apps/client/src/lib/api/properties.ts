import {
  CreatePropertyDTO,
  PropertiesResponse,
  Property,
  UpdatePropertyDTO,
} from "@repo/types";
import { apiFetch } from "./client";

const BASE_URL = "/api/properties";

export function getProperties() {
  return apiFetch<PropertiesResponse>({
    service: "PROPERTY",
    path: BASE_URL,
    options: {
      auth: false,
    },
  });
}

export function getProperty(propertyId: string) {
  return apiFetch<{ property: Property }>({
    service: "PROPERTY",
    path: `${BASE_URL}/${propertyId}`,
    options: {
      auth: false,
    },
  });
}

export function createProperty(data: CreatePropertyDTO) {
  return apiFetch<Property>({
    service: "PROPERTY",
    path: BASE_URL,
    options: {
      method: "POST",
      body: JSON.stringify(data),
    },
  });
}

export function updateProperty(propertyId: string, data: UpdatePropertyDTO) {
  return apiFetch<Property>({
    service: "PROPERTY",
    path: `${BASE_URL}/${propertyId}`,
    options: {
      method: "PUT",
      body: JSON.stringify(data),
    },
  });
}

export function deleteProperty(propertyId: string) {
  return apiFetch<void>({
    service: "PROPERTY",
    path: `${BASE_URL}/${propertyId}`,
    options: {
      method: "DELETE",
    },
  });
}

export function getUserProperties() {
  return apiFetch<PropertiesResponse>({
    service: "PROPERTY",
    path: `${BASE_URL}/user/me`,
  });
}

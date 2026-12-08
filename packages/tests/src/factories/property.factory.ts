import { Property } from "@repo/types";
import { createFactory } from "./factory";
import Decimal from "decimal.js";

export const createProperty = createFactory<Property>({
  id: "01900000-0000-7000-8000-000000000001",
  ownerId: "test-user-id",
  name: "Test Hotel",
  slug: "test-hotel",
  description: "Test description",
  type: "HOTEL",
  status: "DRAFT",
  address: "Via Roma 1",
  city: "Roma",
  region: "Lazio",
  postalCode: "00100",
  countryCode: "IT",
  latitude: new Decimal("41.9028"),
  longitude: new Decimal("12.4964"),
  phone: "+122345123559",
  email: "test-hotel@test.com",
  website: "www.test-hotel.com",
  createdAt: new Date(),
  updatedAt: new Date(),
});

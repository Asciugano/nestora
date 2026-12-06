export type {
  Property,
  PropertyMember,
  Accommodation,
  PropertyImage,
  AccommodationImage,
  Amenity,
  Review,
} from "@repo/property-db";

export {
  PropertyType,
  PropertyStatus,
  PropertyMemberRole,
  AccommodationType,
  AmenityCategory,
  ReviewStatus,
} from "@repo/property-db/generated/enums";

import type { Property } from "@repo/property-db";

export interface PropertiesResponse {
  data: Property[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

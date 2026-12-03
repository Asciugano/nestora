import { PropertyDetails } from "@/components/properties/property-details";
import { properties } from "@/mock-data/properties";

export default function PropertyPage() {
  const property = properties[0];

  return <PropertyDetails property={property} />;
}

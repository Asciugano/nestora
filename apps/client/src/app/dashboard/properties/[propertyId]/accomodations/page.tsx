export const instant = false;
export default async function PropertyAccomodationsPage({
  params,
}: {
  params: Promise<{ propertyId: string }>;
}) {
  const { propertyId } = await params;
  return <div>PropertyAccomodationsPage {propertyId}</div>;
}

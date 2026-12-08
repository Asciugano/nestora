import { vi, type Mock } from "vitest";

type MockPrismaDelegate = {
  [
    K in
      | "findUnique"
      | "findUniqueOrThrow"
      | "findFirst"
      | "findFirstOrThrow"
      | "findMany"
      | "create"
      | "createMany"
      | "update"
      | "updateMany"
      | "upsert"
      | "delete"
      | "deleteMany"
      | "count"
      | "aggregate"
  ]: Mock;
};

type MockPrisma = {
  property: MockPrismaDelegate;
  propertyMember: MockPrismaDelegate;
  propertyImage: MockPrismaDelegate;
  accommodation: MockPrismaDelegate;
  amenity: MockPrismaDelegate;
  review: MockPrismaDelegate;

  $connect: Mock;
  $disconnect: Mock;
  $transaction: Mock;
};

export function createMockPrismaDelegate(): MockPrismaDelegate {
  return {
    findUnique: vi.fn(),
    findUniqueOrThrow: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    createMany: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
    upsert: vi.fn(),
    delete: vi.fn(),
    deleteMany: vi.fn(),
    count: vi.fn(),
    aggregate: vi.fn(),
  };
}

export function createMockPrisma(): MockPrisma {
  return {
    property: createMockPrismaDelegate(),
    propertyMember: createMockPrismaDelegate(),
    propertyImage: createMockPrismaDelegate(),
    accommodation: createMockPrismaDelegate(),
    amenity: createMockPrismaDelegate(),
    review: createMockPrismaDelegate(),

    $connect: vi.fn(),
    $disconnect: vi.fn(),
    $transaction: vi.fn(),
  };
}

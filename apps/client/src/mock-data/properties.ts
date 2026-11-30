import { Property } from "@repo/types";

export const properties: Property[] = [
  {
    id: "019a0000-0000-7000-8000-000000000001",
    ownerId: "yJ4t6XanJcTTEGXY7YUbE4PJcE9Y4XPl",
    name: "Grand Hotel Milano",
    slug: "grand-hotel-milano",
    description: "A modern hotel in the heart of Milan.",

    type: "HOTEL",
    status: "PUBLISHED",

    address: "Via Roma 12",
    city: "Milano",
    region: "Lombardia",
    postalCode: "20121",
    countryCode: "IT",

    latitude: 45.4642,
    longitude: 9.19,

    phone: "+39 02 1234567",
    email: "info@example.com",
    website: "https://example.com",

    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "019a0000-0000-7000-8000-000000000002",
    ownerId: "1",
    name: "Villa Toscana",
    slug: "villa-toscana",
    description: null,

    type: "VILLA",
    status: "DRAFT",

    address: "Via delle Colline 24",
    city: "Firenze",
    region: "Toscana",
    postalCode: "50125",
    countryCode: "IT",

    latitude: null,
    longitude: null,

    phone: null,
    email: null,
    website: null,

    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "019a0000-0000-7000-8000-000000000003",
    ownerId: "1",
    name: "Casa del Lago",
    slug: "casa-del-lago",
    description: "A beautiful apartment overlooking Lake Como.",

    type: "APARTMENT",
    status: "PUBLISHED",

    address: "Via Lungolago 8",
    city: "Como",
    region: "Lombardia",
    postalCode: "22100",
    countryCode: "IT",

    latitude: 45.8081,
    longitude: 9.0852,

    phone: null,
    email: "info@example.com",
    website: null,

    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

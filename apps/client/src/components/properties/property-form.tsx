"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";

import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import { Textarea } from "@repo/ui/components/ui/textarea";

import { formatPropertyType } from "@/lib/format-property";
import { Field } from "@repo/ui/components/ui/field";
import { Label } from "@repo/ui/components/ui/label";

const propertyTypes = [
  "HOTEL",
  "APARTMENT",
  "VILLA",
  "BED_AND_BREAKFAST",
  "HOSTEL",
  "RESORT",
];

export function PropertyForm({ property }: { property?: any }) {
  const [form, setForm] = useState({
    name: property?.name ?? "",
    type: property?.type ?? "HOTEL",
    description: property?.description ?? "",
    address: property?.address ?? "",
    city: property?.city ?? "",
    region: property?.region ?? "",
    postalCode: property?.postalCode ?? "",
    countryCode: property?.countryCode ?? "IT",
    phone: property?.phone ?? "",
    email: property?.email ?? "",
    website: property?.website ?? "",
  });

  function updateField(field: string, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    // TODO: collegare la mutation API.
    console.log(form);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold">General information</h2>
          <p className="text-sm text-muted-foreground">
            Add the basic information about your property.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field>
            <Label>Property name</Label>
            <Input
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Grand Hotel Torino"
            />
          </Field>

          <Field>
            <Label>Property type</Label>
            <select
              value={form.type}
              onChange={(e) => updateField("type", e.target.value)}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              {propertyTypes.map((type) => (
                <option key={type} value={type}>
                  {formatPropertyType(type)}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field>
          <Label>Description</Label>
          <Textarea
            rows={5}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Describe your property..."
          />
        </Field>
      </section>

      <div className="border-t" />

      <section className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold">Location</h2>
          <p className="text-sm text-muted-foreground">
            Where is your property located?
          </p>
        </div>

        <Field>
          <Label>Address</Label>
          <Input
            required
            value={form.address}
            onChange={(e) => updateField("address", e.target.value)}
            placeholder="Via Roma 123"
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field>
            <Label>City</Label>
            <Input
              required
              value={form.city}
              onChange={(e) => updateField("city", e.target.value)}
              placeholder="Torino"
            />
          </Field>

          <Field>
            <Label>Region</Label>
            <Input
              value={form.region}
              onChange={(e) => updateField("region", e.target.value)}
              placeholder="Piemonte"
            />
          </Field>

          <Field>
            <Label>Postal code</Label>
            <Input
              value={form.postalCode}
              onChange={(e) => updateField("postalCode", e.target.value)}
            />
          </Field>

          <Field>
            <Label>Country code</Label>
            <Input
              required
              maxLength={2}
              value={form.countryCode}
              onChange={(e) =>
                updateField("countryCode", e.target.value.toUpperCase())
              }
            />
          </Field>
        </div>
      </section>

      <div className="border-t" />

      <section className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold">Contact information</h2>
          <p className="text-sm text-muted-foreground">
            Add the contact details for your property.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field>
            <Label>Phone</Label>
            <Input
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
            />
          </Field>

          <Field>
            <Label>Email</Label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
            />
          </Field>
        </div>

        <Field>
          <Label>Website</Label>
          <Input
            type="url"
            value={form.website}
            onChange={(e) => updateField("website", e.target.value)}
          />
        </Field>
      </section>

      <div className="flex flex-col w-full gap-3 border-t pt-6 sm:flex-row">
        <Button asChild variant="destructive">
          <Link href="/dashboard/properties">
            <ArrowLeft className="mr-2 size-4" />
            Cancel
          </Link>
        </Button>

        <Button type="submit">
          <Save className="mr-2 size-4" />
          {property ? "Save changes" : "Create property"}
        </Button>
      </div>
    </form>
  );
}

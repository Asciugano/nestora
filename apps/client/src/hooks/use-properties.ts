import {
  createProperty,
  deleteProperty,
  getProperties,
  getProperty,
  getUserProperties,
  updateProperty,
} from "@/lib/api/properties";
import { CreatePropertyDTO, UpdatePropertyDTO } from "@repo/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const propertyKeys = {
  all: ["properties"] as const,
  lists: () => [...propertyKeys.all, "list"] as const,
  list: (filters?: object) => [...propertyKeys.lists(), filters] as const,
  details: () => [...propertyKeys.all, "detail"] as const,
  detail: (id: string) => [...propertyKeys.details(), id] as const,
};

export function useProperty(propertyId: string) {
  return useQuery({
    queryKey: propertyKeys.detail(propertyId),
    queryFn: () => getProperty(propertyId),
    enabled: Boolean(propertyId),
    select: (res) => res.property,
  });
}

export function useUserProperties() {
  return useQuery({
    queryKey: ["properties", "user"],
    queryFn: getUserProperties,
    select: (res) => res.data,
  });
}

export function useProperties() {
  return useQuery({
    queryKey: propertyKeys.lists(),
    queryFn: getProperties,
    select: (res) => res.data,
  });
}

export function useCreateProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePropertyDTO) => createProperty(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: propertyKeys.lists(),
      });
    },
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteProperty(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: propertyKeys.all,
      });
    },
  });
}

export function useUpdateProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      propertyId,
      data,
    }: {
      propertyId: string;
      data: UpdatePropertyDTO;
    }) => updateProperty(propertyId, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: propertyKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: propertyKeys.detail(variables.propertyId),
      });
    },
  });
}

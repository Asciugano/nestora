import {
  createProperty,
  deleteProperty,
  getProperties,
  updateProperty,
} from "@/lib/api/properties";
import { CreatePropertyDTO, UpdatePropertyDTO } from "@repo/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const propertyKeys = {
  all: ["properties"] as const,
  lists: () => [...propertyKeys.all, "list"] as const,
  details: () => [...propertyKeys.all, "detail"] as const,
  detail: (id: string) => [...propertyKeys.details(), id] as const,
};

export function useProperties() {
  return useQuery({
    queryKey: propertyKeys.lists(),
    queryFn: getProperties,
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

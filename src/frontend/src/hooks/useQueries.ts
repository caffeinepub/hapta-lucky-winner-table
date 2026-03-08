import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { HaptaRow } from "../backend.d";
import { useActor } from "./useActor";

export function useGetRows() {
  const { actor, isFetching } = useActor();
  return useQuery<HaptaRow[]>({
    queryKey: ["rows"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRows();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveRows() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (rows: HaptaRow[]) => {
      if (!actor) return;
      await actor.saveRows(rows);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rows"] });
    },
  });
}

export function useResetRows() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) return;
      await actor.resetRows();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rows"] });
    },
  });
}

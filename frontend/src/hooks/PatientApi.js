import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import api from "../services/api";

// GET ALL PATIENTS
export const usePatients = () => {
  return useQuery({
    queryKey: ["patients"],
    queryFn: async () => {
      const response = await api.get("/api/patients");
      return response.data;
    },
  });
};

// ADD NEW PATIENT
export const useAddPatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (patientData) => {
      const response = await api.post("/api/patients", patientData);
      return response.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["patients"],
      });
    },
  });
};
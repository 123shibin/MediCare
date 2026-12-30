
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import api from "../services/api";

// ======================================================
// ADD NEW PATIENT
// ======================================================

export const useAddPatient = () => {

  const queryClient = useQueryClient();

  return useMutation({

    mutationFn: async (patientData) => {

      const response = await api.post(
        "/api/patients",
        patientData
      );

      return response.data;
    },

    onSuccess: (data) => {

      console.log("Patient created successfully:", data);

      // Refresh patient list if it is cached
      queryClient.invalidateQueries({
        queryKey: ["patients"],
      });

    },

    onError: (error) => {

      console.error(
        "Patient creation failed:",
        error.response?.data?.message ||
        error.message
      );

    },

  });
};

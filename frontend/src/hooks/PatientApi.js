import {
  useMutation,
  useQuery,
} from "@tanstack/react-query";

import api from "../services/api";


// ======================================================
// ADD NEW PATIENT
// ======================================================

export const useAddPatient = () => {

  return useMutation({

    mutationFn: async (patientData) => {

      const response = await api.post(
        "/api/patients",
        patientData
      );

      return response.data;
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



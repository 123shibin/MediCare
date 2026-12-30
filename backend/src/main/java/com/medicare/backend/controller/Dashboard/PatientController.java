
package com.medicare.backend.controller.Dashboard;

import com.medicare.backend.dto.userdto.PatientRequest;
import com.medicare.backend.models.dashboard.Patient;
import com.medicare.backend.service.Dashboard.PatientService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/patients")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175"
})
public class PatientController {

    private final PatientService patientService;

    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    // Create patient
    @PostMapping
    public ResponseEntity<Patient> createPatient(
            @RequestBody PatientRequest request) {

        Patient savedPatient =
            patientService.createPatient(request);

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(savedPatient);
    }

    // Get all patients
    @GetMapping
    public ResponseEntity<List<Patient>> getAllPatients() {

        return ResponseEntity.ok(
            patientService.getAllPatients()
        );
    }

    // Get patient by ID
    @GetMapping("/{id}")
    public ResponseEntity<Patient> getPatientById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            patientService.getPatientById(id)
        );
    }

    // Handle duplicate MRN
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(
            IllegalArgumentException exception) {

        return ResponseEntity
            .badRequest()
            .body(Map.of("message", exception.getMessage()));
    }
}

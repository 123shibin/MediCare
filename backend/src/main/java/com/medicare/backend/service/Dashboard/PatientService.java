
package com.medicare.backend.service.Dashboard;

import com.medicare.backend.dto.userdto.PatientRequest;
import com.medicare.backend.models.dashboard.Patient;
import com.medicare.backend.models.dashboard.PatientReport;
import com.medicare.backend.models.dashboard.PatientLabResult;
import com.medicare.backend.repository.Dashboard.PatientRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    @Transactional
    public Patient createPatient(PatientRequest request) {

        // Check duplicate medical record number
        if (patientRepository.existsByMedicalRecordNumber(
                request.medicalRecordNumber())) {

            throw new IllegalArgumentException(
                "Medical record number already exists"
            );
        }

        Patient patient = new Patient();

        // Personal details
        patient.setFirstName(request.firstName());
        patient.setLastName(request.lastName());
        patient.setDateOfBirth(request.dateOfBirth());
        patient.setGender(request.gender());
        patient.setPhone(request.phone());
        patient.setEmail(request.email());
        patient.setAddress(request.address());
        patient.setEmergencyName(request.emergencyName());
        patient.setEmergencyPhone(request.emergencyPhone());
        patient.setMedicalRecordNumber(request.medicalRecordNumber());
        patient.setAdmissionDate(request.admissionDate());
        patient.setPrimaryDiagnosis(request.primaryDiagnosis());
        patient.setAllergies(request.allergies());

        // Care team
        patient.setSupervisor(request.supervisor());
        patient.setCaregiver(request.caregiver());
        patient.setCareNotes(request.careNotes());

        // Latest vitals
        patient.setBloodPressure(request.bloodPressure());
        patient.setHeartRate(request.heartRate());
        patient.setTemperature(request.temperature());
        patient.setOxygen(request.oxygen());
        patient.setRespiratoryRate(request.respiratoryRate());
        patient.setWeight(request.weight());

        // Save reports
        if (request.reports() != null) {

            for (PatientRequest.ReportRequest item : request.reports()) {

                PatientReport report = new PatientReport();

                report.setTitle(item.title());
                report.setType(item.type());
                report.setDate(item.date());
                report.setProvider(item.provider());
                report.setNotes(item.notes());

                patient.addReport(report);
            }
        }

        // Save laboratory results
        if (request.labs() != null) {

            for (PatientRequest.LabRequest item : request.labs()) {

                PatientLabResult lab = new PatientLabResult();

                lab.setTest(item.test());
                lab.setResult(item.result());
                lab.setUnit(item.unit());
                lab.setReferenceRange(item.range());
                lab.setDate(item.date());
                lab.setStatus(item.status());

                patient.addLab(lab);
            }
        }

        // One save persists patient, reports and labs
        return patientRepository.save(patient);
    }

    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    public Patient getPatientById(Long id) {
        return patientRepository.findById(id)
            .orElseThrow(() ->
                new RuntimeException("Patient not found with ID: " + id)
            );
    }
}

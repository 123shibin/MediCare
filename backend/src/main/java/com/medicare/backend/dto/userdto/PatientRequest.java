
package com.medicare.backend.dto.userdto;

import java.time.LocalDate;
import java.util.List;

public record PatientRequest(

    // Personal details
    String firstName,
    String lastName,
    LocalDate dateOfBirth,
    String gender,
    String phone,
    String email,
    String address,
    String emergencyName,
    String emergencyPhone,
    String medicalRecordNumber,
    LocalDate admissionDate,
    String primaryDiagnosis,
    String allergies,

    // Care team
    String supervisor,
    String caregiver,
    String careNotes,

    // Vitals
    String bloodPressure,
    String heartRate,
    String temperature,
    String oxygen,
    String respiratoryRate,
    String weight,

    // Reports
    List<ReportRequest> reports,

    // Labs
    List<LabRequest> labs

) {

    public record ReportRequest(
        String title,
        String type,
        LocalDate date,
        String provider,
        String notes
    ) {}

    public record LabRequest(
        String test,
        String result,
        String unit,
        String range,
        LocalDate date,
        String status
    ) {}
}

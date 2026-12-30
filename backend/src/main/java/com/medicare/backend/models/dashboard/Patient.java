
package com.medicare.backend.models.dashboard;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;
import java.util.List;

@Entity
@Table(name = "patients")
@Getter
@Setter
@NoArgsConstructor
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Personal details
    private String firstName;
    private String lastName;
    private LocalDate dateOfBirth;
    private String gender;
    private String phone;
    private String email;

    @Column(length = 1000)
    private String address;

    private String emergencyName;
    private String emergencyPhone;

    @Column(unique = true, nullable = false)
    private String medicalRecordNumber;

    private LocalDate admissionDate;

    @Column(length = 1000)
    private String primaryDiagnosis;

    @Column(length = 1000)
    private String allergies;

    // Care team
    private String supervisor;
    private String caregiver;

    @Column(length = 3000)
    private String careNotes;

    // Latest vitals
    private String bloodPressure;
    private String heartRate;
    private String temperature;
    private String oxygen;
    private String respiratoryRate;
    private String weight;

    private LocalDateTime createdAt;

    // Patient reports
    @OneToMany(
    mappedBy = "patient",
    cascade = CascadeType.ALL,
    orphanRemoval = true
    )
    private List<PatientReport> reports = new ArrayList<>();

    // Patient lab results
    @OneToMany(
    mappedBy = "patient",
    cascade = CascadeType.ALL,
    orphanRemoval = true
    )
    private Set<PatientLabResult> labs = new HashSet<>();

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public void addReport(PatientReport report) {
        reports.add(report);
        report.setPatient(this);
    }

    public void addLab(PatientLabResult lab) {
        labs.add(lab);
        lab.setPatient(this);
    }
}

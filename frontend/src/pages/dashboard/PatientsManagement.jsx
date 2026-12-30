
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Search, Eye, Plus, UserRoundPlus } from 'lucide-react';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/table';

import { Badge } from '../../components/badge';

import { useSelector } from 'react-redux';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../components/dialog';

import { usePatients } from '../../hooks/PatientApi';

export default function PatientsManagement() {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  // Check logged-in staff role
  const isStaff = useSelector(
    (state) => state.auth.role === 'Caregiver'
  );

  // Fetch patients from backend using React Query
  const {
    data: patientRecords = [],
    isLoading,
    isError,
    error,
  } = usePatients();

  // Calculate patient age
  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return '—';

    const today = new Date();
    const birthDate = new Date(dateOfBirth);

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDifference =
      today.getMonth() - birthDate.getMonth();

    if (
      monthDifference < 0 ||
      (monthDifference === 0 &&
        today.getDate() < birthDate.getDate())
    ) {
      age -= 1;
    }

    return age;
  };

  // Convert backend patient records into table-friendly data
  const patients = patientRecords.map((patient) => ({
    ...patient,

    id: patient.id,

    name: `${patient.firstName || ''} ${patient.lastName || ''}`.trim(),

    age: calculateAge(patient.dateOfBirth),

    diagnosis: patient.primaryDiagnosis || '—',

    caregiver: patient.caregiver || '—',

    supervisor: patient.supervisor || '—',

    admissionDate: patient.admissionDate || '—',

    status: 'New',

    lastVitals: {
      bloodPressure: patient.bloodPressure
        ? `${patient.bloodPressure} mmHg`
        : 'Not recorded',

      heartRate: patient.heartRate
        ? `${patient.heartRate} bpm`
        : 'Not recorded',

      temperature: patient.temperature
        ? `${patient.temperature}°F`
        : 'Not recorded',

      oxygen: patient.oxygen
        ? `${patient.oxygen}%`
        : 'Not recorded',
    },
  }));

  // Open patient details dialog
  const handleViewPatient = (patient) => {
    setSelectedPatient(patient);
    setIsViewDialogOpen(true);
  };

  // Search patients by name or diagnosis
  const filteredPatients = patients.filter((patient) =>
    patient.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase()) ||

    patient.diagnosis
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  // Status badge styling
  const getStatusVariant = (status) => {
    switch (status) {
      case 'Stable':
        return 'default';

      case 'Monitoring':
        return 'secondary';

      case 'Critical':
        return 'destructive';

      default:
        return 'outline';
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="page-container">
        <p>Loading patients...</p>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="page-container">
        <p className="error-message">
          {error?.response?.data?.message ||
            'Failed to load patients. Please try again.'}
        </p>
      </div>
    );
  }

  return (
    <div className="page-container">

      {/* Page Header */}
      <div className="page-header">

        <div>
          <div className="eyebrow">
            Clinical directory
          </div>

          <h1 className="page-title">
            Patients Overview
          </h1>

          <p className="page-description">
            View and monitor all patients in the system
          </p>
        </div>

        <div className="page-header-actions">

          {/* Patient Statistics */}
          <div className="stats-row">

            <div className="stat-card">
              <div className="stat-value">
                {patients.length}
              </div>

              <div className="stat-label">
                Total Patients
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-value">
                {patients.filter(
                  (p) => p.status === 'Stable'
                ).length}
              </div>

              <div className="stat-label">
                Stable
              </div>
            </div>

            <div className="stat-card critical">
              <div className="stat-value">
                {patients.filter(
                  (p) => p.status === 'Critical'
                ).length}
              </div>

              <div className="stat-label">
                Critical
              </div>
            </div>

          </div>

          {/* Add Patient Button */}
          {isStaff && (
            <button
              className="btn-primary add-patient-button"
              onClick={() => navigate('/patients/new')}
              type="button"
            >
              <UserRoundPlus size={18} />

              Add patient

              <Plus
                size={14}
                className="button-end-icon"
              />
            </button>
          )}

        </div>
      </div>

      {/* Patient Table */}
      <div className="content-card">

        {/* Search Bar */}
        <div className="search-bar">

          <Search
            className="search-icon"
            size={20}
          />

          <input
            type="text"
            placeholder="Search patients by name or diagnosis..."
            value={searchQuery}
            onChange={(e) =>
              setSearchQuery(e.target.value)
            }
            className="search-input"
          />

        </div>

        <Table>

          <TableHeader>
            <TableRow>
              <TableHead>Patient Name</TableHead>
              <TableHead>Age</TableHead>
              <TableHead>Diagnosis</TableHead>
              <TableHead>Caregiver</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Admission Date</TableHead>
              <TableHead className="text-center">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>

            {filteredPatients.length > 0 ? (

              filteredPatients.map((patient) => (

                <TableRow key={patient.id}>

                  <TableCell className="font-medium">
                    {patient.name}
                  </TableCell>

                  <TableCell>
                    {patient.age}
                  </TableCell>

                  <TableCell>
                    {patient.diagnosis}
                  </TableCell>

                  <TableCell>
                    {patient.caregiver}
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant={getStatusVariant(
                        patient.status
                      )}
                    >
                      {patient.status}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    {patient.admissionDate}
                  </TableCell>

                  <TableCell>
                    <div className="flex justify-center">

                      <button
                        className="btn-icon"
                        onClick={() =>
                          handleViewPatient(patient)
                        }
                        type="button"
                      >
                        <Eye size={16} />
                      </button>

                    </div>
                  </TableCell>

                </TableRow>

              ))

            ) : (

              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center"
                >
                  {searchQuery
                    ? 'No matching patients found.'
                    : 'No patients found. Add your first patient.'}
                </TableCell>
              </TableRow>

            )}

          </TableBody>

        </Table>
      </div>

      {/* Patient Details Dialog */}
      <Dialog
        open={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
      >

        <DialogContent>

          <DialogHeader>
            <DialogTitle>
              Patient Details
            </DialogTitle>

            <DialogDescription>
              Overview of patient information and vitals
            </DialogDescription>
          </DialogHeader>

          {selectedPatient && (

            <div className="patient-details">

              {/* Personal Information */}
              <div className="detail-section">

                <h3 className="section-title">
                  Personal Information
                </h3>

                <div className="detail-grid">

                  <div className="detail-item">
                    <span className="detail-label">
                      Name:
                    </span>

                    <span className="detail-value">
                      {selectedPatient.name}
                    </span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">
                      Age:
                    </span>

                    <span className="detail-value">
                      {selectedPatient.age} years
                    </span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">
                      Diagnosis:
                    </span>

                    <span className="detail-value">
                      {selectedPatient.diagnosis}
                    </span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">
                      Status:
                    </span>

                    <Badge
                      variant={getStatusVariant(
                        selectedPatient.status
                      )}
                    >
                      {selectedPatient.status}
                    </Badge>
                  </div>

                </div>
              </div>

              {/* Care Team */}
              <div className="detail-section">

                <h3 className="section-title">
                  Care Team
                </h3>

                <div className="detail-grid">

                  <div className="detail-item">
                    <span className="detail-label">
                      Caregiver:
                    </span>

                    <span className="detail-value">
                      {selectedPatient.caregiver}
                    </span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">
                      Supervisor:
                    </span>

                    <span className="detail-value">
                      {selectedPatient.supervisor}
                    </span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">
                      Admission Date:
                    </span>

                    <span className="detail-value">
                      {selectedPatient.admissionDate}
                    </span>
                  </div>

                </div>
              </div>

              {/* Latest Vitals */}
              <div className="detail-section">

                <h3 className="section-title">
                  Latest Vitals
                </h3>

                <div className="vitals-grid">

                  <div className="vital-card">
                    <div className="vital-label">
                      Blood Pressure
                    </div>

                    <div className="vital-value">
                      {selectedPatient.lastVitals.bloodPressure}
                    </div>
                  </div>

                  <div className="vital-card">
                    <div className="vital-label">
                      Heart Rate
                    </div>

                    <div className="vital-value">
                      {selectedPatient.lastVitals.heartRate}
                    </div>
                  </div>

                  <div className="vital-card">
                    <div className="vital-label">
                      Temperature
                    </div>

                    <div className="vital-value">
                      {selectedPatient.lastVitals.temperature}
                    </div>
                  </div>

                  <div className="vital-card">
                    <div className="vital-label">
                      Oxygen Level
                    </div>

                    <div className="vital-value">
                      {selectedPatient.lastVitals.oxygen}
                    </div>
                  </div>

                </div>
              </div>

            </div>
          )}

        </DialogContent>
      </Dialog>

    </div>
  );
}

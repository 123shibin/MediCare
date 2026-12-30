import { useState } from 'react';
import '../styles/dashboard.css'
import { useNavigate } from 'react-router';
import { useAddPatient } from '../hooks/PatientApi';
import {
  Activity,
  ArrowLeft,
  Beaker,
  Check,
  ClipboardPlus,
  FileClock,
  HeartPulse,
  Plus,
  Trash2,
  UserRound,
  UsersRound,
} from 'lucide-react';

const initialForm = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: '',
  phone: '',
  email: '',
  address: '',
  emergencyName: '',
  emergencyPhone: '',
  medicalRecordNumber: '',
  admissionDate: new Date().toISOString().slice(0, 10),
  primaryDiagnosis: '',
  allergies: '',
  supervisor: '',
  caregiver: '',
  careNotes: '',
  bloodPressure: '',
  heartRate: '',
  temperature: '',
  oxygen: '',
  respiratoryRate: '',
  weight: '',
};

const emptyReport = { title: '', type: 'Clinical assessment', date: '', provider: '', notes: '' };
const emptyLab = { test: '', result: '', unit: '', range: '', date: '', status: 'Normal' };

export default function AddPatientPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [reports, setReports] = useState([{ ...emptyReport }]);
  const [labs, setLabs] = useState([{ ...emptyLab }]);
  const [saved, setSaved] = useState(false);

  const addPatientMutation = useAddPatient();

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const updateListItem = (setter, index, field, value) => {
    setter((items) => items.map((item, itemIndex) => (
      itemIndex === index ? { ...item, [field]: value } : item
    )));
  };

  const removeListItem = (setter, index) => {
    setter((items) => items.filter((_, itemIndex) => itemIndex !== index));
  };


const handleSubmit = (event) => {

  event.preventDefault();

  const patient = {

    ...form,

    // Reports
    reports: reports
      .filter(report =>
        report.title.trim() || report.notes.trim()
      )
      .map(report => ({
        ...report,
        date: report.date || null
      })),

    // Lab results
    labs: labs
      .filter(lab =>
        lab.test.trim() || lab.result.trim()
      )
      .map(lab => ({
        ...lab,
        date: lab.date || null
      }))

  };

  addPatientMutation.mutate(patient, {

    onSuccess: () => {

      setSaved(true);

      setTimeout(() => {
        navigate("/staff-dashboard");
      }, 700);

    }

  });

};


  return (
    <div className="page-container add-patient-page">
      <div className="patient-form-topbar">
        <button className="back-button" onClick={() => navigate('/staff-dashboard')} type="button">
          <ArrowLeft size={17} />
          Patients
        </button>
        <div className="record-status">
          <span className="status-dot" />
          New clinical record
        </div>
      </div>

      <div className="add-patient-hero">
        <div>
          <div className="eyebrow">Patient intake</div>
          <h1 className="page-title">Add a new patient</h1>
          <p className="page-description">
            Create one complete care record with current clinical context and supporting results.
          </p>
        </div>
        <div className="intake-mark" aria-hidden="true">
          <ClipboardPlus size={28} />
        </div>
      </div>

      <form className="patient-intake-form" onSubmit={handleSubmit}>
        <FormSection
          icon={UserRound}
          number="01"
          title="Personal details"
          description="Identity, contact, admission, and emergency information."
        >
          <div className="clinical-form-grid">
            <Field label="First name" name="firstName" value={form.firstName} onChange={updateField} required />
            <Field label="Last name" name="lastName" value={form.lastName} onChange={updateField} required />
            <Field label="Date of birth" name="dateOfBirth" value={form.dateOfBirth} onChange={updateField} type="date" required />
            <SelectField label="Gender" name="gender" value={form.gender} onChange={updateField} required>
              <option value="">Select</option>
              <option>Female</option>
              <option>Male</option>
              <option>Non-binary</option>
              <option>Prefer not to say</option>
            </SelectField>
            <Field label="Phone" name="phone" value={form.phone} onChange={updateField} type="tel" required />
            <Field label="Email" name="email" value={form.email} onChange={updateField} type="email" />
            <Field label="Medical record no." name="medicalRecordNumber" value={form.medicalRecordNumber} onChange={updateField} placeholder="MRN-2026-001" required />
            <Field label="Admission date" name="admissionDate" value={form.admissionDate} onChange={updateField} type="date" required />
            <Field className="field-span-2" label="Home address" name="address" value={form.address} onChange={updateField} />
            <Field label="Emergency contact" name="emergencyName" value={form.emergencyName} onChange={updateField} />
            <Field label="Emergency phone" name="emergencyPhone" value={form.emergencyPhone} onChange={updateField} type="tel" />
            <Field className="field-span-2" label="Primary diagnosis" name="primaryDiagnosis" value={form.primaryDiagnosis} onChange={updateField} required />
            <Field className="field-span-2" label="Known allergies" name="allergies" value={form.allergies} onChange={updateField} placeholder="Enter none if no known allergies" />
          </div>
        </FormSection>

        <FormSection
          icon={UsersRound}
          number="02"
          title="Assign care team"
          description="Set accountable clinical and day-to-day care roles."
        >
          <div className="clinical-form-grid">
            <SelectField label="Clinical supervisor" name="supervisor" value={form.supervisor} onChange={updateField} required>
              <option value="">Select supervisor</option>
              <option>Dr. Sarah Johnson</option>
              <option>Dr. Priya Nair</option>
              <option>Dr. Daniel Brooks</option>
            </SelectField>
            <SelectField label="Primary caregiver" name="caregiver" value={form.caregiver} onChange={updateField} required>
              <option value="">Select caregiver</option>
              <option>Michael Chen</option>
              <option>Emily Rodriguez</option>
              <option>Lisa Anderson</option>
            </SelectField>
            <TextAreaField className="field-span-2" label="Care instructions and handover notes" name="careNotes" value={form.careNotes} onChange={updateField} />
          </div>
        </FormSection>

        <FormSection
          icon={HeartPulse}
          number="03"
          title="Latest vitals"
          description="Enter the most recent verified observations."
          aside={<span className="section-chip"><Activity size={13} /> Latest reading</span>}
        >
          <div className="vitals-entry-grid">
            <VitalField label="Blood pressure" name="bloodPressure" value={form.bloodPressure} onChange={updateField} unit="mmHg" placeholder="120/80" />
            <VitalField label="Heart rate" name="heartRate" value={form.heartRate} onChange={updateField} unit="bpm" placeholder="72" />
            <VitalField label="Temperature" name="temperature" value={form.temperature} onChange={updateField} unit="°F" placeholder="98.6" />
            <VitalField label="Oxygen saturation" name="oxygen" value={form.oxygen} onChange={updateField} unit="%" placeholder="98" />
            <VitalField label="Respiratory rate" name="respiratoryRate" value={form.respiratoryRate} onChange={updateField} unit="/min" placeholder="16" />
            <VitalField label="Weight" name="weight" value={form.weight} onChange={updateField} unit="kg" placeholder="72.5" />
          </div>
        </FormSection>

        <FormSection
          icon={FileClock}
          number="04"
          title="Past and present reports"
          description="Record assessments, discharge notes, imaging, or specialist reports."
          aside={
            <button className="add-row-button" type="button" onClick={() => setReports((items) => [...items, { ...emptyReport }])}>
              <Plus size={15} /> Add report
            </button>
          }
        >
          <div className="repeatable-list">
            {reports.map((report, index) => (
              <div className="repeatable-row report-row" key={`report-${index}`}>
                <div className="row-index">{String(index + 1).padStart(2, '0')}</div>
                <Field label="Report title" value={report.title} onChange={(event) => updateListItem(setReports, index, 'title', event.target.value)} placeholder="e.g. Cardiology review" />
                <SelectField label="Report type" value={report.type} onChange={(event) => updateListItem(setReports, index, 'type', event.target.value)}>
                  <option>Clinical assessment</option>
                  <option>Specialist report</option>
                  <option>Imaging</option>
                  <option>Discharge summary</option>
                  <option>Care plan</option>
                </SelectField>
                <Field label="Report date" value={report.date} onChange={(event) => updateListItem(setReports, index, 'date', event.target.value)} type="date" />
                <Field label="Provider" value={report.provider} onChange={(event) => updateListItem(setReports, index, 'provider', event.target.value)} />
                <TextAreaField className="report-notes" label="Summary / findings" value={report.notes} onChange={(event) => updateListItem(setReports, index, 'notes', event.target.value)} />
                {reports.length > 1 && (
                  <button className="remove-row-button" type="button" onClick={() => removeListItem(setReports, index)} aria-label={`Remove report ${index + 1}`}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </FormSection>

        <FormSection
          icon={Beaker}
          number="05"
          title="Lab results"
          description="Add current or historical results and their clinical status."
          aside={
            <button className="add-row-button" type="button" onClick={() => setLabs((items) => [...items, { ...emptyLab }])}>
              <Plus size={15} /> Add result
            </button>
          }
        >
          <div className="repeatable-list">
            {labs.map((lab, index) => (
              <div className="repeatable-row lab-row" key={`lab-${index}`}>
                <div className="row-index">{String(index + 1).padStart(2, '0')}</div>
                <Field label="Test name" value={lab.test} onChange={(event) => updateListItem(setLabs, index, 'test', event.target.value)} placeholder="e.g. Hemoglobin" />
                <Field label="Result" value={lab.result} onChange={(event) => updateListItem(setLabs, index, 'result', event.target.value)} />
                <Field label="Unit" value={lab.unit} onChange={(event) => updateListItem(setLabs, index, 'unit', event.target.value)} placeholder="g/dL" />
                <Field label="Reference range" value={lab.range} onChange={(event) => updateListItem(setLabs, index, 'range', event.target.value)} />
                <Field label="Collected" value={lab.date} onChange={(event) => updateListItem(setLabs, index, 'date', event.target.value)} type="date" />
                <SelectField label="Status" value={lab.status} onChange={(event) => updateListItem(setLabs, index, 'status', event.target.value)}>
                  <option>Normal</option>
                  <option>High</option>
                  <option>Low</option>
                  <option>Critical</option>
                  <option>Pending</option>
                </SelectField>
                {labs.length > 1 && (
                  <button className="remove-row-button" type="button" onClick={() => removeListItem(setLabs, index)} aria-label={`Remove lab result ${index + 1}`}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </FormSection>

        <div className="form-submit-bar">
          <div className="submit-note">
            <Check size={16} />
            Required fields are marked with an asterisk.
          </div>
          <div className="form-actions">
            <button className="btn-secondary" type="button" onClick={() => navigate('/?section=patients')}>Cancel</button>
            
            <button
              className="btn-primary save-patient-button"
              type="submit"
              disabled={addPatientMutation.isPending}
            >
              {addPatientMutation.isPending
                ? "Saving patient..."
                : saved
                  ? "Patient saved"
                  : "Create patient record"}
            </button>

            {addPatientMutation.isError && (
              <p className="error-message">
                {addPatientMutation.error.response?.data?.message ||
                  "Failed to save patient. Please try again."}
              </p>
            )}

          </div>
        </div>
      </form>
    </div>
  );
}

function FormSection({ icon: Icon, number, title, description, aside, children }) {
  return (
    <section className="patient-form-section">
      <div className="form-section-header">
        <div className="section-identity">
          <div className="section-icon"><Icon size={18} /></div>
          <div>
            <div className="section-number">SECTION {number}</div>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
        </div>
        {aside}
      </div>
      <div className="form-section-body">{children}</div>
    </section>
  );
}

function Field({ label, className = '', ...props }) {
  return (
    <label className={`clinical-field ${className}`}>
      <span>{label}{props.required && <b aria-hidden="true"> *</b>}</span>
      <input {...props} />
    </label>
  );
}

function SelectField({ label, className = '', children, ...props }) {
  return (
    <label className={`clinical-field ${className}`}>
      <span>{label}{props.required && <b aria-hidden="true"> *</b>}</span>
      <select {...props}>{children}</select>
    </label>
  );
}

function TextAreaField({ label, className = '', ...props }) {
  return (
    <label className={`clinical-field ${className}`}>
      <span>{label}</span>
      <textarea rows="3" {...props} />
    </label>
  );
}

function VitalField({ label, unit, ...props }) {
  return (
    <label className="vital-entry">
      <span>{label}</span>
      <div>
        <input {...props} inputMode="decimal" />
        <strong>{unit}</strong>
      </div>
    </label>
  );
}

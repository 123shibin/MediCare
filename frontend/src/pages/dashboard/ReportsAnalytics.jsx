
import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

import {
  Users,
  CalendarCheck,
  Activity,
  ClipboardList,
} from 'lucide-react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/tabs';
import { usePatients } from '../../hooks/PatientApi';

// Convert YYYY-MM-DD into a local Date
const parseDate = (value) => {
  if (!value) return null;

  const [year, month, day] = String(value).split('-').map(Number);

  if (!year || !month || !day) return null;

  const date = new Date(year, month - 1, day);

  return Number.isNaN(date.getTime()) ? null : date;
};

// Extract a numeric value from strings such as "75 bpm" or "97%"
const parseNumber = (value) => {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const number = Number.parseFloat(String(value).replace(/[^\d.-]/g, ''));

  return Number.isFinite(number) ? number : null;
};

// Extract systolic pressure from values such as "120/80"
const parseSystolicBP = (value) => {
  if (!value) return null;

  return parseNumber(String(value).split('/')[0]);
};

const calculateAverage = (values) => {
  const validValues = values.filter((value) => value !== null);

  if (!validValues.length) return null;

  return validValues.reduce((total, value) => total + value, 0)
    / validValues.length;
};

const formatAverage = (value, suffix = '') => {
  return value === null
    ? 'N/A'
    : `${value.toFixed(1)}${suffix}`;
};

export default function ReportsAnalytics() {

  // Fetch real patient records from Spring Boot
  const {
    data: patientRecords = [],
    isLoading,
    isError,
    error,
  } = usePatients();

  const patients = Array.isArray(patientRecords)
    ? patientRecords
    : [];

  const analytics = useMemo(() => {

    const now = new Date();

    // Generate the last four months dynamically
    const monthlyAdmissions = [];

    for (let i = 3; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      monthlyAdmissions.push({
        month: date.toLocaleString('en-US', {
          month: 'short',
        }),
        year: date.getFullYear(),
        admissions: 0,
      });
    }

    // Count admissions using admissionDate
    patients.forEach((patient) => {
      const admissionDate = parseDate(patient.admissionDate);

      if (!admissionDate) return;

      const matchingMonth = monthlyAdmissions.find(
        (item) =>
          item.month === admissionDate.toLocaleString('en-US', {
            month: 'short',
          }) &&
          item.year === admissionDate.getFullYear()
      );

      if (matchingMonth) {
        matchingMonth.admissions++;
      }
    });

    // Current month admissions
    const currentMonthAdmissions = patients.filter((patient) => {
      const date = parseDate(patient.admissionDate);

      return date &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear();
    }).length;

    // Patients with at least one recorded vital
    const patientsWithVitals = patients.filter((patient) => {
      return [
        patient.bloodPressure,
        patient.heartRate,
        patient.temperature,
        patient.oxygen,
        patient.respiratoryRate,
        patient.weight,
      ].some((value) => value !== null &&
        value !== undefined &&
        String(value).trim() !== '');
    }).length;

    // Calculate averages from currently recorded patient vitals
    const averageBP = calculateAverage(
      patients.map((patient) =>
        parseSystolicBP(patient.bloodPressure)
      )
    );

    const averageHR = calculateAverage(
      patients.map((patient) =>
        parseNumber(patient.heartRate)
      )
    );

    const averageOxygen = calculateAverage(
      patients.map((patient) =>
        parseNumber(patient.oxygen)
      )
    );

    return {
      monthlyAdmissions,
      currentMonthAdmissions,
      patientsWithVitals,
      averageBP,
      averageHR,
      averageOxygen,
    };

  }, [patients]);

  const summaryStats = [
    {
      title: 'Total Patient Records',
      value: patients.length,
      icon: Users,
    },
    {
      title: 'Admissions This Month',
      value: analytics.currentMonthAdmissions,
      icon: CalendarCheck,
    },
    {
      title: 'Patients With Recorded Vitals',
      value: analytics.patientsWithVitals,
      icon: Activity,
    },
    {
      title: 'Patients Without Recorded Vitals',
      value: patients.length - analytics.patientsWithVitals,
      icon: ClipboardList,
    },
  ];

  if (isLoading) {
    return (
      <div className="page-container">
        <p>Loading reports and analytics...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="page-container">
        <h2>Unable to load analytics</h2>
        <p>
          {error?.response?.data?.message ||
            'Failed to retrieve patient records. Please try again.'}
        </p>
      </div>
    );
  }

  return (
    <div className="page-container">

      {/* PAGE HEADER */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Reports & Analytics
          </h1>

          <p className="page-description">
            Patient statistics and recorded vital information
          </p>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="stats-grid">
        {summaryStats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.title} className="stat-card-large">

              <div className="stat-header">
                <div className="stat-icon">
                  <Icon size={24} />
                </div>
              </div>

              <div className="stat-content">
                <div className="stat-value-large">
                  {stat.value}
                </div>

                <div className="stat-label">
                  {stat.title}
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* ANALYTICS TABS */}
      <Tabs defaultValue="admissions" className="reports-tabs">

        <TabsList>
          <TabsTrigger value="admissions">
            Admissions
          </TabsTrigger>

          <TabsTrigger value="vitals">
            Vitals Overview
          </TabsTrigger>
        </TabsList>

        {/* ADMISSIONS TAB */}
        <TabsContent value="admissions">

          <div className="content-card">

            <div className="chart-header">
              <h3 className="chart-title">
                Monthly Patient Admissions
              </h3>

              <p className="chart-description">
                Patient admissions over the last four months
              </p>
            </div>

            {patients.length === 0 ? (
              <p>No patient records available.</p>
            ) : (
              <div className="chart-container">

                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={analytics.monthlyAdmissions}>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e2e8f0"
                    />

                    <XAxis
                      dataKey="month"
                      stroke="#64748b"
                    />

                    <YAxis
                      allowDecimals={false}
                      stroke="#64748b"
                    />

                    <Tooltip />

                    <Bar
                      dataKey="admissions"
                      fill="#3b82f6"
                      name="Admissions"
                      radius={[4, 4, 0, 0]}
                    />

                  </BarChart>
                </ResponsiveContainer>

              </div>
            )}

          </div>

        </TabsContent>

        {/* VITALS TAB */}
        <TabsContent value="vitals">

          <div className="content-card">

            <div className="chart-header">
              <h3 className="chart-title">
                Average Recorded Vital Signs
              </h3>

              <p className="chart-description">
                Averages calculated from the currently recorded
                patient vital values.
              </p>
            </div>

            <div className="stats-grid">

              <div className="stat-card-large">
                <div className="stat-content">
                  <div className="stat-value-large">
                    {formatAverage(analytics.averageBP)}
                  </div>

                  <div className="stat-label">
                    Average Systolic Blood Pressure (mmHg)
                  </div>
                </div>
              </div>

              <div className="stat-card-large">
                <div className="stat-content">
                  <div className="stat-value-large">
                    {formatAverage(analytics.averageHR)}
                  </div>

                  <div className="stat-label">
                    Average Heart Rate (bpm)
                  </div>
                </div>
              </div>

              <div className="stat-card-large">
                <div className="stat-content">
                  <div className="stat-value-large">
                    {formatAverage(analytics.averageOxygen, '%')}
                  </div>

                  <div className="stat-label">
                    Average Oxygen Saturation
                  </div>
                </div>
              </div>

            </div>

            {patients.length === 0 && (
              <p>No patient records available.</p>
            )}

          </div>

        </TabsContent>

      </Tabs>

    </div>
  );
}

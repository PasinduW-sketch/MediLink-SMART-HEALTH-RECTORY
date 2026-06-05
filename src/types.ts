export type Doctor = {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  rating: number;
  patients: number;
  experience: string;
  availability: string[];
  image: string;
  phone: string;
};

export type Hospital = {
  id: string;
  name: string;
  distance: string;
  address: string;
  phone: string;
  emergency: boolean;
  rating: number;
  lat: number;
  lng: number;
};

export type Appointment = {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  date: string;
  time: string;
  status: "scheduled" | "completed" | "cancelled";
  reason: string;
  type: "clinic" | "video";
};

export type Prescription = {
  id: string;
  medicine: string;
  dosage: string;
  frequency: string;
  duration: string;
  doctor: string;
  date: string;
  status: "active" | "completed";
  instructions: string;
};

export type Reminder = {
  id: string;
  title: string;
  medicine: string;
  dosage: string;
  timeTime: string;
  completedDays: string[];
  active: boolean;
};

export type HealthRecord = {
  id: string;
  date: string;
  patientId: string;
  bloodPressure: string;
  heartRate: string;
  weight: string;
  temperature: string;
  notes: string;
};

export type PatientProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  bloodGroup: string;
  dob: string;
  insuranceId: string;
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
};

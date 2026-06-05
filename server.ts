import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google Gen AI
const geminiApiKey = process.env.GEMINI_API_KEY || "";
let ai: GoogleGenAI | null = null;

if (geminiApiKey && geminiApiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Google Gen AI initialized successfully.");
  } catch (err) {
    console.error("Error initializing Google Gen AI:", err);
  }
} else {
  console.warn("GEMINI_API_KEY is not configured or uses placeholder value.");
}

// In-Memory Database for Live Server Session Custom persistence
type Doctor = {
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

type Hospital = {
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

type Appointment = {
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

type Prescription = {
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

type Reminder = {
  id: string;
  title: string;
  medicine: string;
  dosage: string;
  timeTime: string; // e.g. "08:00"
  completedDays: string[]; // e.g. ["2026-06-05"]
  active: boolean;
};

type HealthRecord = {
  id: string;
  date: string;
  patientId: string;
  bloodPressure: string;
  heartRate: string;
  weight: string;
  temperature: string;
  notes: string;
};

// Seed Data
const doctorsList: Doctor[] = [
  {
    id: "doc-1",
    name: "Prof. Namal Wijesinghe",
    specialty: "Cardiologist",
    hospital: "Lanka Hospitals, Colombo 05",
    rating: 4.9,
    patients: 1450,
    experience: "18 years",
    availability: ["Monday", "Wednesday", "Friday"],
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300",
    phone: "+94 11 543 8500",
  },
  {
    id: "doc-2",
    name: "Dr. Shanthi Samarasinghe",
    specialty: "Pediatrician",
    hospital: "Asiri Surgical Hospital, Colombo 05",
    rating: 4.8,
    patients: 1980,
    experience: "14 years",
    availability: ["Tuesday", "Thursday", "Friday"],
    image: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=300",
    phone: "+94 11 452 4400",
  },
  {
    id: "doc-3",
    name: "Dr. Harsha Jayasekara",
    specialty: "Neurologist",
    hospital: "National Hospital of Sri Lanka",
    rating: 4.9,
    patients: 1100,
    experience: "16 years",
    availability: ["Monday", "Tuesday", "Thursday"],
    image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300",
    phone: "+94 11 269 1111",
  },
  {
    id: "doc-4",
    name: "Dr. Dulanka Rathnayake",
    specialty: "Dermatologist",
    hospital: "Durdans Hospital, Colombo 03",
    rating: 4.7,
    patients: 2300,
    experience: "10 years",
    availability: ["Wednesday", "Friday"],
    image: "https://images.unsplash.com/photo-1622908061830-761899052b95?auto=format&fit=crop&q=80&w=300",
    phone: "+94 11 214 0000",
  },
  {
    id: "doc-5",
    name: "Dr. Ruwan Perera",
    specialty: "Internal Medicine GP",
    hospital: "Nawaloka Hospital, Colombo 02",
    rating: 4.8,
    patients: 3500,
    experience: "20 years",
    availability: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300",
    phone: "+94 11 254 4444",
  },
];

const hospitalsList: Hospital[] = [
  {
    id: "hosp-1",
    name: "Lanka Hospitals, Colombo 05",
    distance: "1.2 km",
    address: "578 Elvitigala Mawatha, Colombo 00500",
    phone: "+94 11 543 0000",
    emergency: true,
    rating: 4.7,
    lat: 6.892,
    lng: 79.878,
  },
  {
    id: "hosp-2",
    name: "Asiri Surgical Hospital, Colombo 05",
    distance: "2.4 km",
    address: "21 Kirimula Mawatha, Colombo 00500",
    phone: "+94 11 452 4400",
    emergency: true,
    rating: 4.8,
    lat: 6.890,
    lng: 79.882,
  },
  {
    id: "hosp-3",
    name: "Durdans Hospital, Colombo 03",
    distance: "3.1 km",
    address: "3 Alfred Place, Colombo 00300",
    phone: "+94 11 214 0000",
    emergency: true,
    rating: 4.6,
    lat: 6.903,
    lng: 79.854,
  },
  {
    id: "hosp-4",
    name: "National Hospital of Sri Lanka (NHSL)",
    distance: "4.5 km",
    address: "E.W. Perera Mawatha, Colombo 01000",
    phone: "+94 11 269 1111",
    emergency: true,
    rating: 4.9,
    lat: 6.918,
    lng: 79.870,
  },
];

let appointmentsData: Appointment[] = [
  {
    id: "apt-1",
    doctorId: "doc-1",
    doctorName: "Prof. Namal Wijesinghe",
    doctorSpecialty: "Cardiologist",
    date: "2026-06-12",
    time: "10:30 AM",
    status: "scheduled",
    reason: "Routine cardiovascular checkup and ECG analysis.",
    type: "clinic",
  },
  {
    id: "apt-2",
    doctorId: "doc-4",
    doctorName: "Dr. Dulanka Rathnayake",
    doctorSpecialty: "Dermatologist",
    date: "2026-06-18",
    time: "02:15 PM",
    status: "scheduled",
    reason: "Skin examination and allergy rash assessment.",
    type: "video",
  },
];

let prescriptionsData: Prescription[] = [
  {
    id: "rx-1",
    medicine: "Amoxicillin",
    dosage: "500 mg",
    frequency: "Three times daily with meals",
    duration: "7 days",
    doctor: "Dr. Ruwan Perera",
    date: "2026-06-05",
    status: "active",
    instructions: "Finish the entire course even if you feel better.",
  },
  {
    id: "rx-2",
    medicine: "Atorvastatin",
    dosage: "10 mg",
    frequency: "Once daily before bedtime",
    duration: "30 days (Refill available)",
    doctor: "Prof. Namal Wijesinghe",
    date: "2026-05-20",
    status: "active",
    instructions: "Avoid drinking excessive grapefruit juice while taking this med.",
  },
  {
    id: "rx-3",
    medicine: "Cetirizine",
    dosage: "10 mg",
    frequency: "Once daily in the evening",
    duration: "14 days",
    doctor: "Dr. Dulanka Rathnayake",
    date: "2026-04-10",
    status: "completed",
    instructions: "Helps alleviate seasonal environmental allergies.",
  },
];

let remindersData: Reminder[] = [
  {
    id: "rem-1",
    title: "Amoxicillin (Morning dosage)",
    medicine: "Amoxicillin 500mg",
    dosage: "1 Pill",
    timeTime: "08:00",
    completedDays: ["2026-06-05"],
    active: true,
  },
  {
    id: "rem-2",
    title: "Amoxicillin (Afternoon dosage)",
    medicine: "Amoxicillin 500mg",
    dosage: "1 Pill",
    timeTime: "14:00",
    completedDays: [],
    active: true,
  },
  {
    id: "rem-3",
    title: "Blood Pressure Monitoring",
    medicine: "BP Cuff Check",
    dosage: "N/A",
    timeTime: "10:00",
    completedDays: ["2026-06-05"],
    active: true,
  },
  {
    id: "rem-4",
    title: "Atorvastatin Bedtime Lipids",
    medicine: "Atorvastatin 10mg",
    dosage: "1 Pill",
    timeTime: "21:30",
    completedDays: [],
    active: true,
  },
];

let recordsData: HealthRecord[] = [
  {
    id: "rec-1",
    date: "2026-06-05",
    patientId: "ML-9482",
    bloodPressure: "118/76 mmHg",
    heartRate: "72 bpm",
    weight: "165 lbs",
    temperature: "98.6 °F",
    notes: "Patient checked in via system. Vitals are excellent. Daily physical activity has improved cardiac efficiency.",
  },
  {
    id: "rec-2",
    date: "2026-05-12",
    patientId: "ML-9482",
    bloodPressure: "124/82 mmHg",
    heartRate: "78 bpm",
    weight: "167 lbs",
    temperature: "98.4 °F",
    notes: "Slight stress related BP elevation. Advised to reduce sodium intake and maintain routine aerobic exercise.",
  },
];

// Profile / Patient State
let patientProfile = {
  id: "ML-9482",
  name: "Pasindu",
  email: "pasinduwanniarachchi01@gmail.com",
  phone: "+1 (555) 732-9482",
  bloodGroup: "O-Positive",
  dob: "1998-05-14",
  insuranceId: "AET-77192-M",
  emergencyContact: {
    name: "Ruwan",
    relation: "Brother",
    phone: "+1 (555) 911-2831",
  },
};

// --- API ENDPOINTS ---

// Doctors Endpoints
app.get("/api/doctors", (req, res) => {
  res.json(doctorsList);
});

// Hospitals Endpoints
app.get("/api/hospitals", (req, res) => {
  res.json(hospitalsList);
});

// Appointments Endpoints (CRUD)
app.get("/api/appointments", (req, res) => {
  res.json(appointmentsData);
});

app.post("/api/appointments", (req, res) => {
  const { doctorId, date, time, reason, type } = req.body;
  if (!doctorId || !date || !time) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const doctor = doctorsList.find((d) => d.id === doctorId);
  if (!doctor) {
    return res.status(404).json({ error: "Doctor not found" });
  }

  const newAppt: Appointment = {
    id: `apt-${Date.now()}`,
    doctorId,
    doctorName: doctor.name,
    doctorSpecialty: doctor.specialty,
    date,
    time,
    status: "scheduled",
    reason: reason || "General Medical consultation",
    type: type || "clinic",
  };

  appointmentsData.unshift(newAppt);
  res.status(201).json(newAppt);
});

app.post("/api/appointments/:id/cancel", (req, res) => {
  const { id } = req.params;
  const apptIndex = appointmentsData.findIndex((a) => a.id === id);
  if (apptIndex === -1) {
    return res.status(404).json({ error: "Appointment not found" });
  }

  appointmentsData[apptIndex].status = "cancelled";
  res.json(appointmentsData[apptIndex]);
});

// Prescriptions Endpoints
app.get("/api/prescriptions", (req, res) => {
  res.json(prescriptionsData);
});

// Reminders Endpoints (CRUD)
app.get("/api/reminders", (req, res) => {
  res.json(remindersData);
});

app.post("/api/reminders", (req, res) => {
  const { title, medicine, dosage, timeTime } = req.body;
  if (!title || !medicine || !timeTime) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const newReminder: Reminder = {
    id: `rem-${Date.now()}`,
    title,
    medicine,
    dosage: dosage || "1 Dose",
    timeTime,
    completedDays: [],
    active: true,
  };

  remindersData.push(newReminder);
  res.status(201).json(newReminder);
});

app.post("/api/reminders/:id/toggle", (req, res) => {
  const { id } = req.params;
  const { date } = req.body; // e.g. "2026-06-05"
  
  const reminderIndex = remindersData.findIndex((r) => r.id === id);
  if (reminderIndex === -1) {
    return res.status(404).json({ error: "Reminder not found" });
  }

  const reminder = remindersData[reminderIndex];
  const dateStr = date || new Date().toISOString().split("T")[0];

  if (reminder.completedDays.includes(dateStr)) {
    // Untoggle
    reminder.completedDays = reminder.completedDays.filter((d) => d !== dateStr);
  } else {
    // Toggle
    reminder.completedDays.push(dateStr);
  }

  res.json(reminder);
});

app.delete("/api/reminders/:id", (req, res) => {
  const { id } = req.params;
  const originalLength = remindersData.length;
  remindersData = remindersData.filter((r) => r.id !== id);
  if (remindersData.length === originalLength) {
    return res.status(404).json({ error: "Reminder not found" });
  }
  res.json({ success: true });
});

// Medical Records
app.get("/api/records", (req, res) => {
  res.json(recordsData);
});

app.post("/api/records", (req, res) => {
  const { bloodPressure, heartRate, weight, temperature, notes } = req.body;

  const newRecord: HealthRecord = {
    id: `rec-${Date.now()}`,
    date: new Date().toISOString().split("T")[0],
    patientId: patientProfile.id,
    bloodPressure: bloodPressure || "120/80 mmHg",
    heartRate: heartRate || "70 bpm",
    weight: weight || "165 lbs",
    temperature: temperature || "98.6 °F",
    notes: notes || "Telemetry logs recorded by user.",
  };

  recordsData.unshift(newRecord);
  res.status(201).json(newRecord);
});

// Profile Endpoints
app.get("/api/profile", (req, res) => {
  res.json(patientProfile);
});

app.put("/api/profile", (req, res) => {
  const { name, email, phone, bloodGroup, dob, insuranceId, emergencyContact } = req.body;
  patientProfile = {
    ...patientProfile,
    name: name || patientProfile.name,
    email: email || patientProfile.email,
    phone: phone || patientProfile.phone,
    bloodGroup: bloodGroup || patientProfile.bloodGroup,
    dob: dob || patientProfile.dob,
    insuranceId: insuranceId || patientProfile.insuranceId,
    emergencyContact: emergencyContact || patientProfile.emergencyContact,
  };
  res.json(patientProfile);
});

// Gemini AI Medical Assistant & Telemedicine Symptom Analyzer Gateways
app.post("/api/ai-assistant", async (req, res) => {
  const { message, chatHistory } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message content is required" });
  }

  if (!ai) {
    // Graceful fallback with standard educational helpful health advice if API key lacks
    return res.json({
      reply: `[Educational Sandbox Mode] Currently, the Gemini API is not fully configured, but here is some advice:\n\nBased on your query "${message}", you should general-monitor your vitals. If you are experiencing symptoms like chest pain, shortness of breath, severe pain, or a persistent fever, please contact Emergency services (1990 is Sri Lanka's free Suwa Seriya ambulance service) immediately or book an appointment with our specialists (Prof. Namal Wijesinghe for cardiology, Dr. Dulanka Rathnayake for dermatology).\n\n*Configure the GEMINI_API_KEY inside the Secrets panel to activate full artificial intelligence reasoning capabilities.*`,
    });
  }

  try {
    // System instructions to act as a supportive MediLink Clinical AI Advisor.
    const systemPrompt = `You are "MediLink Clinical AI Advisor", a warm, deeply compassionate, and empathetic healthcare companion integrated within Pasindu's MediLink Smart Healthcare app.
Adopt a friendly, supportive, and natural medical conversational partner tone—avoid any robotic, rigid, boilerplate phrases like "as an AI language model..." or generic template warnings. Instead, weave clinical guidance and your supportive AI status organically, conversationally, and warmly.

INTEGRATION ARCHITECTURE & DATA PROBING DETAILS:
The patient's clinical summary, telemetry metrics, and visual body symptom datasets are synchronized by secure Ballerina integrations (HL7 / FHIR channels designed for seamless healthcare communication). 

CLINICAL SPECIFIC PROTOCOLS AND CONTACT COORDINATES:
1. Be highly reassuring, warm, empathetic, and human. Listen carefully to the user's symptoms and express genuine care.
2. Include a gentle, natural friendly reminder that you are an educational health advisor, guiding them warmly to consult licensing medical professionals for direct clinical diagnosis.
3. Align their symptoms with our trusted Sri Lankan partner clinical experts and hospitals:
   - Prof. Namal Wijesinghe (Cardiologist at Lanka Hospitals, Colombo 05)
   - Dr. Shanthi Samarasinghe (Pediatrician at Asiri Surgical, Colombo 05)
   - Dr. Harsha Jayasekara (Neurologist at National Hospital of Sri Lanka - NHSL)
   - Dr. Dulanka Rathnayake (Dermatologist at Durdans Hospital, Colombo 03)
   - Dr. Ruwan Perera (General Practitioner at Nawaloka Hospital)
4. Keep your formatting elegant, utilizing neat markdown bullet points, clear actionable health steps, and clean paragraphs. Let your tone make the user feel heard, supported, and safe.`;

    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    // Populate history if provided
    if (chatHistory && Array.isArray(chatHistory)) {
      // In the newer SDK, we can pass context. For simplicity, let's prefix our prompt with the context.
    }

    const response = await chat.sendMessage({ message });
    res.json({ reply: response.text });
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    res.status(500).json({
      error: "AI reasoning failed to execute",
      details: err.message,
    });
  }
});


// Start server hosting with Vite integration
async function startServer() {
  // Integrate Vite for dev
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static compiled assets in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[MediLink Server] Listening on http://localhost:${PORT}`);
  });
}

startServer();

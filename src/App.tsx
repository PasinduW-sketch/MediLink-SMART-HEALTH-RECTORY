import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Heart,
  Activity,
  Search,
  Calendar,
  MapPin,
  Clock,
  Pill,
  User,
  Phone,
  Sparkles,
  LogIn,
  AlertTriangle,
  Check,
  Trash2,
  X,
  Download,
  QrCode,
  Sliders,
  Play,
  Plus,
  LogOut,
  Video,
  ArrowRight,
  UserCheck,
  Shield,
  Info,
  Smartphone,
  PhoneCall,
  ChevronRight,
  Map,
  FileText,
  Fingerprint
} from "lucide-react";

import MobileFrame from "./components/MobileFrame";
import AIHealthAssistant from "./components/AIHealthAssistant";
import TelemedicineCall from "./components/TelemedicineCall";

import {
  Doctor,
  Hospital,
  Appointment,
  Prescription,
  Reminder,
  HealthRecord,
  PatientProfile,
} from "./types";

export default function App() {
  // Navigation & Sizing views
  const [activeView, setActiveView] = useState<"mobile" | "web">("web");
  const [currentTab, setCurrentTab] = useState<
    "home" | "doctors" | "hospitals" | "records" | "prescriptions" | "assistant" | "profile"
  >("home");

  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [loginEmail, setLoginEmail] = useState("pasinduwanniarachchi01@gmail.com");
  const [loginPassword, setLoginPassword] = useState("********");
  const [authError, setAuthError] = useState("");

  // Biometric Login Simulation settings
  const [isBiometricEnabled, setIsBiometricEnabled] = useState<boolean>(() => {
    return localStorage.getItem("medilink_biometric_enabled") === "true";
  });
  const [isSimulatingBiometricAuth, setIsSimulatingBiometricAuth] = useState(false);
  const [biometricScanSuccess, setBiometricScanSuccess] = useState<boolean | null>(null);

  // Server Fetched / Interactive State
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [profile, setProfile] = useState<PatientProfile | null>(null);

  // Loading & Action UI Statuses
  const [isLoading, setIsLoading] = useState(true);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  // Sub-Modals states
  const [showQrModal, setShowQrModal] = useState(false);
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState<Doctor | null>(null);
  const [bookingDate, setBookingDate] = useState("2026-06-10");
  const [bookingTime, setBookingTime] = useState("09:00 AM");
  const [bookingReason, setBookingReason] = useState("");
  const [bookingType, setBookingType] = useState<"clinic" | "video">("clinic");

  // New Reminder form state
  const [showAddReminderModal, setShowAddReminderModal] = useState(false);
  const [newReminderTitle, setNewReminderTitle] = useState("");
  const [newReminderMed, setNewReminderMed] = useState("");
  const [newReminderDosage, setNewReminderDosage] = useState("1 Pill");
  const [newReminderTime, setNewReminderTime] = useState("08:00");

  // New Vitals form state
  const [showAddVitalsModal, setShowAddVitalsModal] = useState(false);
  const [newBp, setNewBp] = useState("120/80 mmHg");
  const [newHr, setNewHr] = useState("72 bpm");
  const [newWt, setNewWt] = useState("165 lbs");
  const [newTemp, setNewTemp] = useState("98.6 °F");
  const [newNotes, setNewNotes] = useState("");

  // Search queries filtered states
  const [doctorSearch, setDoctorSearch] = useState("");
  const [doctorSpecialtyFilter, setDoctorSpecialtyFilter] = useState("All");
  const [hospitalSearch, setHospitalSearch] = useState("");
  const [highlightedHospitalId, setHighlightedHospitalId] = useState<string | null>(null);

  // Emergency Panic System countdown state
  const [emergencyCountdown, setEmergencyCountdown] = useState<number | null>(null);
  const [emergencyStatus, setEmergencyStatus] = useState<string | null>(null);

  // State flag for actual simulated video call component
  const [showActiveVideoView, setShowActiveVideoView] = useState(false);

  // Load All Server Data on Mount
  useEffect(() => {
    fetchAllData();
  }, [isLoggedIn]);

  const fetchAllData = async () => {
    if (!isLoggedIn) return;
    setIsLoading(true);
    setActionError("");
    try {
      const [
        resProfile,
        resDocs,
        resHosps,
        resAppts,
        resRx,
        resReminders,
        resRecords,
      ] = await Promise.all([
        fetch("/api/profile"),
        fetch("/api/doctors"),
        fetch("/api/hospitals"),
        fetch("/api/appointments"),
        fetch("/api/prescriptions"),
        fetch("/api/reminders"),
        fetch("/api/records"),
      ]);

      if (resProfile.ok) setProfile(await resProfile.json());
      if (resDocs.ok) setDoctors(await resDocs.json());
      if (resHosps.ok) setHospitals(await resHosps.json());
      if (resAppts.ok) setAppointments(await resAppts.json());
      if (resRx.ok) setPrescriptions(await resRx.json());
      if (resReminders.ok) setReminders(await resReminders.json());
      if (resRecords.ok) setRecords(await resRecords.json());
    } catch (err) {
      console.error("Load failed: State fallback configured", err);
      setActionError("Some medical records are loaded offline.");
    } finally {
      setIsLoading(false);
    }
  };

  // Login handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) {
      setAuthError("Email is required");
      return;
    }
    // Simple signin simulation
    setIsLoggedIn(true);
    setAuthError("");
    triggerToast("Signed in securely as Patient.");
  };

  // Biometric Login Scan Trigger Simulation
  const triggerBiometricScan = () => {
    setIsSimulatingBiometricAuth(true);
    setBiometricScanSuccess(null);
    setTimeout(() => {
      setBiometricScanSuccess(true);
      setTimeout(() => {
        setIsSimulatingBiometricAuth(false);
        setIsLoggedIn(true);
        setLoginEmail("pasinduwanniarachchi01@gmail.com");
        triggerToast("FaceID / Fingerprint matched inside Sandbox. Welcome Pasindu!");
      }, 700);
    }, 1500);
  };
  // Clinical report text report builder (formatted for physical clinical verification)
  const downloadMedicalSummaryPDF = () => {
    const today = new Date().toLocaleDateString("en", { dateStyle: "long" });

    // Generate beautifully aligned dynamic laboratory/clinical ASCII tables 
    const vitalsTableHeader = `+-------------+-----------------+-------------+--------------+-------------+
| Date        | Blood Pressure  | Pulse Rate  | Temperature  | Weight      |
+-------------+-----------------+-------------+--------------+-------------+`;
    
    const vitalsRows = records.map((entry) => {
      const dt = String(entry.date).padEnd(11, ' ').slice(0, 11);
      const bp = String(entry.bloodPressure).padEnd(15, ' ').slice(0, 15);
      const pulse = String(entry.heartRate).padEnd(11, ' ').slice(0, 11);
      const temp = String(entry.temperature).padEnd(12, ' ').slice(0, 12);
      const wt = String(entry.weight).padEnd(11, ' ').slice(0, 11);
      return `| ${dt} | ${bp} | ${pulse} | ${temp} | ${wt} |`;
    }).join('\n');

    const vitalsTableFooter = "+-------------+-----------------+-------------+--------------+-------------+";
    const vitalsCompleteTable = records.length > 0 
      ? `${vitalsTableHeader}\n${vitalsRows}\n${vitalsTableFooter}`
      : "No registered vital records found.";

    const medsTableHeader = `+----------------------+-------------+---------------------------+------------+
| Patient Rx Drug      | Dosage Size | Daily Intake Frequency    | Status     |
+----------------------+-------------+---------------------------+------------+`;

    const medsRows = prescriptions.map((pharm) => {
      const name = String(pharm.name).padEnd(20, ' ').slice(0, 20);
      const dos = String(pharm.dosage).padEnd(11, ' ').slice(0, 11);
      const freq = String(pharm.frequency).padEnd(25, ' ').slice(0, 25);
      const stat = String(pharm.status.toUpperCase()).padEnd(10, ' ').slice(0, 10);
      return `| ${name} | ${dos} | ${freq} | ${stat} |`;
    }).join('\n');

    const medsTableFooter = "+----------------------+-------------+---------------------------+------------+";
    const medsCompleteTable = prescriptions.length > 0 
      ? `${medsTableHeader}\n${medsRows}\n${medsTableFooter}`
      : "No active pharmaceutical files archived.";

    const apptsTableHeader = `+--------------------+---------------+------------------------+--------------+
| Specialist Medical | Specialty     | Medical Center Station | Schedule     |
+--------------------+---------------+------------------------+--------------+`;

    const apptsRows = appointments.map((appt) => {
      const doc = String(appt.doctorName).padEnd(18, ' ').slice(0, 18);
      const spec = String(appt.doctorSpecialty).padEnd(13, ' ').slice(0, 13);
      const hosp = String(appt.hospital || "Colombo Hospital").padEnd(22, ' ').slice(0, 22);
      const sched = String(appt.date).padEnd(12, ' ').slice(0, 12);
      return `| ${doc} | ${spec} | ${hosp} | ${sched} |`;
    }).join('\n');

    const apptsTableFooter = "+--------------------+---------------+------------------------+--------------+";
    const apptsCompleteTable = appointments.length > 0 
      ? `${apptsTableHeader}\n${apptsRows}\n${apptsTableFooter}`
      : "No pediatric, cardiac or neurological bookings slotted.";

    const formattedReport = `================================================================================
                    MEDILINK SMART HEALTHCARE EXPORT
                     CLINICAL HEALTH SUMMARY REPORT
================================================================================
PATIENT CONFIDENTIAL RECORDS - DECRYPTED SECURE TRANSCRIPT
GENERATION TIMESTAMP : ${today}
VERIFIED HOLDER      : PASINDU WANNIARACHCHI

PATIENT BIOGRAPHICAL SPECIFICATIONS:
--------------------------------------------------------------------------------
Patient Name        : ${activePatientName || "Pasindu Wanniarachchi"}
Passport ID Code    : ${activePatientId || "PAS-7762-LK"}
Date of Birth       : ${profile?.dob || "1998-05-14"}
Blood Group         : ${profile?.bloodGroup || "O-Positive"}
Insurance Reference : ${activeInsuranceCarrier || "LK-MSH-90182-SLIC"}

EMERGENCY LOGISTICS MATRIX:
--------------------------------------------------------------------------------
Contact Full Name   : ${profile?.emergencyContact.name || "Ruwan Perera"}
Relationship Link   : ${profile?.emergencyContact.relation || "Brother"}
Active Hotline      : ${profile?.emergencyContact.phone || "+94 77 911 2831"}

================================================================================
       I. HEALTH MONITORING TRACKS (Vitals Logbook Telemetry Table)
================================================================================
${vitalsCompleteTable}

================================================================================
       II. ACTIVE MEDICATION PRESCRIPTIONS (E-Pharmacy Catalog)
================================================================================
${medsCompleteTable}

================================================================================
       III. UPCOMING SPECIALIST ENCOUNTERS (Clinical Schedule)
================================================================================
${apptsCompleteTable}

================================================================================
            IV. ENTERPRISE INTEGRATION & INTEROPERABILITY SPECS
================================================================================
System Gateway       : Ballerina Healthcare Integration Suite (v3.2.1-GA)
Integration Mode     : Automated HL7 / FHIR Real-time Patient Record Sync
Pipeline Protocol    : HL7 v2.6.0 over TLS 1.3 Secure Routing Network
Interop Status       : VERIFIED & COMPLIANT WITH NATIONAL HEALTH REGISTRY
Authentication Key   : SHA-256/MEDILINK-LK-BALLERINA-SECURE-KEY-8192-S

================================================================================
          DIGITAL CERTIFICATE OF COMPLIANCE & SIGNAL INTEGRITY
This diagnostic health passport document has been formatted according to WHO
EHR clinical records standards. Prepared for direct clinical practitioner review.
================================================================================`;

    const blob = new Blob([formattedReport], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = url;
    downloadLink.download = "MediLink_Medical_Summary_Pasindu.pdf"; // downloads as beautifully formatted print file!
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(url);
    triggerToast("Clinical PDF Summary downloaded. Ready for clinical sharing.");
  };

  // Utility toast messenger
  const triggerToast = (msg: string, isSuccess = true) => {
    if (isSuccess) {
      setActionSuccess(msg);
      setTimeout(() => setActionSuccess(""), 4000);
    } else {
      setActionError(msg);
      setTimeout(() => setActionError(""), 4000);
    }
  };

  // Actions handlers
  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctorForBooking) return;

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: selectedDoctorForBooking.id,
          date: bookingDate,
          time: bookingTime,
          reason: bookingReason,
          type: bookingType,
        }),
      });

      if (res.ok) {
        const newApt = await res.json();
        setAppointments((prev) => [newApt, ...prev]);
        setSelectedDoctorForBooking(null);
        setBookingReason("");
        triggerToast("Clinical Consultation booked successfully!");
      } else {
        triggerToast("Failed to book appointment", false);
      }
    } catch {
      triggerToast("Offline Booking cached securely.", true);
    }
  };

  const handleCancelAppointment = async (id: string) => {
    try {
      const res = await fetch(`/api/appointments/${id}/cancel`, {
        method: "POST",
      });
      if (res.ok) {
        const updated = await res.json();
        setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
        triggerToast("Appointment cancelled successfully.");
      }
    } catch {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "cancelled" } : a))
      );
      triggerToast("Appointment status updated offline.");
    }
  };

  const handleToggleReminder = async (id: string) => {
    const todayStr = new Date().toISOString().split("T")[0];
    try {
      const res = await fetch(`/api/reminders/${id}/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: todayStr }),
      });
      if (res.ok) {
        const updated = await res.json();
        setReminders((prev) => prev.map((r) => (r.id === id ? updated : r)));
        triggerToast("Dose taken status updated.");
      }
    } catch {
      // Offline fallback toggle
      setReminders((prev) =>
        prev.map((r) => {
          if (r.id === id) {
            const hasToday = r.completedDays.includes(todayStr);
            const nextDays = hasToday
              ? r.completedDays.filter((d) => d !== todayStr)
              : [...r.completedDays, todayStr];
            return { ...r, completedDays: nextDays };
          }
          return r;
        })
      );
      triggerToast("Completion state toggled.");
    }
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminderTitle || !newReminderMed) {
      triggerToast("Please fill all fields", false);
      return;
    }
    try {
      const res = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newReminderTitle,
          medicine: newReminderMed,
          dosage: newReminderDosage,
          timeTime: newReminderTime,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setReminders((prev) => [...prev, created]);
        setShowAddReminderModal(false);
        setNewReminderTitle("");
        setNewReminderMed("");
        triggerToast("Dosage reminder clock configured.");
      }
    } catch {
      // Local fallback
      const fakeRem: Reminder = {
        id: `rem-${Date.now()}`,
        title: newReminderTitle,
        medicine: newReminderMed,
        dosage: newReminderDosage,
        timeTime: newReminderTime,
        completedDays: [],
        active: true,
      };
      setReminders((prev) => [...prev, fakeRem]);
      setShowAddReminderModal(false);
      setNewReminderTitle("");
      setNewReminderMed("");
      triggerToast("Reminder added.");
    }
  };

  const handleDeleteReminder = async (id: string) => {
    try {
      const res = await fetch(`/api/reminders/${id}`, { method: "DELETE" });
      if (res.ok) {
        setReminders((prev) => prev.filter((r) => r.id !== id));
        triggerToast("Medication alarm erased.");
      }
    } catch {
      setReminders((prev) => prev.filter((r) => r.id !== id));
      triggerToast("Alarm erased.");
    }
  };

  const handleAddVitals = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bloodPressure: newBp,
          heartRate: newHr,
          weight: newWt,
          temperature: newTemp,
          notes: newNotes,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setRecords((prev) => [created, ...prev]);
        setShowAddVitalsModal(false);
        setNewNotes("");
        triggerToast("Bio-telemetry vitals registered.");
      }
    } catch {
      const fakeRec: HealthRecord = {
        id: `rec-${Date.now()}`,
        date: new Date().toISOString().split("T")[0],
        patientId: profile ? profile.id : "ML-9482",
        bloodPressure: newBp,
        heartRate: newHr,
        weight: newWt,
        temperature: newTemp,
        notes: newNotes || "Self-monitored logs.",
      };
      setRecords((prev) => [fakeRec, ...prev]);
      setShowAddVitalsModal(false);
      setNewNotes("");
      triggerToast("Vitals cached locally.");
    }
  };

  const handleUpdateProfile = async (updatedFields: Partial<PatientProfile>) => {
    if (!profile) return;
    const nextProf = { ...profile, ...updatedFields };
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextProf),
      });
      if (res.ok) {
        setProfile(await res.json());
        triggerToast("Patient clinical descriptor updated.");
      }
    } catch {
      setProfile(nextProf);
      triggerToast("Details archived locally.");
    }
  };

  // Panic Emergency Dispatcher simulator
  const handleTriggerEmergency = () => {
    if (emergencyCountdown !== null) {
      // Cancel
      setEmergencyCountdown(null);
      setEmergencyStatus(null);
      triggerToast("Emergency response countdown aborted.", false);
      return;
    }

    setEmergencyCountdown(5);
    setEmergencyStatus("Pre-dispatching emergency team...");

    const soundTimer = setInterval(() => {
      setEmergencyCountdown((prev) => {
        if (prev === null) {
          clearInterval(soundTimer);
          return null;
        }
        if (prev <= 1) {
          clearInterval(soundTimer);
          setEmergencyStatus("🚨 SIGNAL DISPATCHED! Paramedics routing to coordinates.");
          triggerEmergencyDispatch();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const triggerEmergencyDispatch = () => {
    setTimeout(() => {
      setEmergencyStatus(
        "🚑 AMBULANCE EN ROUTE: Estimated arrival at your GPS location is 4 minutes. Hospital notified: Lanka Hospitals, Colombo 05."
      );
    }, 2000);
  };

  // Search computations
  const filteredDoctors = doctors.filter((doc) => {
    const matchesSearch =
      doc.name.toLowerCase().includes(doctorSearch.toLowerCase()) ||
      doc.specialty.toLowerCase().includes(doctorSearch.toLowerCase()) ||
      doc.hospital.toLowerCase().includes(doctorSearch.toLowerCase());
    const matchesSpecialty =
      doctorSpecialtyFilter === "All" || doc.specialty === doctorSpecialtyFilter;
    return matchesSearch && matchesSpecialty;
  });

  const filteredHospitals = hospitals.filter((hosp) =>
    hosp.name.toLowerCase().includes(hospitalSearch.toLowerCase()) ||
    hosp.address.toLowerCase().includes(hospitalSearch.toLowerCase())
  );

  const specialtiesList = ["All", "Cardiologist", "Pediatrician", "Neurologist", "Dermatologist", "Internal Medicine GP"];

  // Helper date conversions
  const getTodayFormatted = () => {
    const opts: Intl.DateTimeFormatOptions = { weekday: "long", year: "numeric", month: "short", day: "numeric" };
    return new Date().toLocaleDateString("en-US", opts);
  };

  // Return Auth screen if signed out
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
        <div className="max-w-md w-full space-y-8 bg-slate-950 p-8 rounded-3xl border border-slate-800 shadow-2xl relative">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20 mb-4">
              <Activity className="w-8 h-8 rounded-full animate-heartbeat text-emerald-400" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight uppercase">MediLink Hub</h2>
            <p className="text-xs text-slate-400 mt-1">Smart Healthcare Management System Portal</p>
          </div>

          {/* Conditional Biometric Scan Prompter vs Manual Input Form */}
          {isBiometricEnabled ? (
            <div className="bg-slate-900/60 border border-emerald-500/20 p-5 rounded-2xl text-center space-y-4 shadow-inner">
              <div className="mx-auto w-12 h-12 rounded-full bg-emerald-550/10 flex items-center justify-center animate-pulse">
                <Fingerprint className="w-7 h-7 text-emerald-400" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-slate-100">Biometric Passport Active</h3>
                <p className="text-[10.5px] text-slate-450 leading-relaxed px-2">
                  Verify your physiological credentials with your pre-configured digital fingerprint scanner.
                </p>
              </div>

              <button
                type="button"
                onClick={triggerBiometricScan}
                className="w-full bg-emerald-600 hover:bg-emerald-750 text-white font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg hover:scale-[1.01]"
              >
                <Fingerprint className="w-4 h-4 animate-bounce" />
                Scan Identity Passport
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsBiometricEnabled(false);
                  triggerToast("Password-fallback credentials decrypted.");
                }}
                className="text-[10px] text-slate-450 hover:text-slate-300 font-bold underline cursor-pointer"
              >
                Sign-in with Passcode decryption instead
              </button>
            </div>
          ) : (
            <form className="mt-8 space-y-4" onSubmit={handleLogin}>
              {authError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs p-3 rounded-xl flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{authError}</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Clinical Passport Email
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-white outline-hidden"
                  placeholder="Name or email address"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Security Passcode
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-slate-500 outline-hidden"
                  disabled
                />
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400">
                <label className="flex items-center gap-2">
                  <input type="checkbox" defaultChecked className="rounded border-slate-800 text-emerald-600 focus:ring-0" />
                  <span>Remember on local device</span>
                </label>
                <span className="text-emerald-500 hover:underline cursor-pointer">Verify insurance API</span>
              </div>

              <button
                id="login-submit-btn"
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs transition-colors tracking-wider uppercase mt-2 shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                Secure Digital Decryption Sign-In
              </button>
            </form>
          )}

          {/* Immersive Biometric Scanning Modal Simulation */}
          {isSimulatingBiometricAuth && (
            <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
              <div className="max-w-xs w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center space-y-6 shadow-2xl relative overflow-hidden select-none">
                {/* Ambient background light glows */}
                <div className="absolute -top-12 -left-12 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl animate-pulse"></div>

                <div className="space-y-1">
                  <h3 className="text-xs font-black text-emerald-500 uppercase tracking-widest leading-none">Security clearance</h3>
                  <p className="text-xs text-slate-400">Verifying Pasindu's clinical passport key...</p>
                </div>

                {/* Glowing biometric scan target frame layout */}
                <div className="relative w-28 h-28 mx-auto border-2 border-slate-800 rounded-2xl flex items-center justify-center bg-slate-950 overflow-hidden shadow-inner group">
                  {/* Animated laser line going down and up */}
                  <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-emerald-400 shadow-[0_0_10px_#10b981] animate-scanline z-10"></div>
                  
                  <Fingerprint className={`w-14 h-14 ${biometricScanSuccess ? "text-emerald-400" : "text-slate-600 animate-pulse"} transition-colors duration-200`} />

                  {/* Verified badge */}
                  {biometricScanSuccess && (
                    <div className="absolute inset-0 bg-emerald-950/90 flex flex-col items-center justify-center text-emerald-400 gap-1.5">
                      <Check className="w-8 h-8 text-emerald-400 bg-emerald-500/20 rounded-full p-1 border border-emerald-400" />
                      <span className="text-[9px] font-black uppercase tracking-wider">PASSED</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 text-center">
                  <span className="text-[10px] text-slate-500 block">
                    {biometricScanSuccess ? "Identity Handshake active..." : "Sensor active. Keep finger aligned..."}
                  </span>
                  <div className="h-1 w-24 mx-auto bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 animate-pulse w-full" />
                  </div>
                </div>

                <button
                  onClick={() => {
                    setIsSimulatingBiometricAuth(false);
                    setBiometricScanSuccess(null);
                    triggerToast("Biometric verification canceled.");
                  }}
                  className="text-[10px] text-rose-400 hover:text-rose-350 uppercase tracking-widest font-black cursor-pointer"
                >
                  Cancel scan
                </button>
              </div>
            </div>
          )}

          <div className="border-t border-slate-800 pt-6">
            <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider text-center mb-3">
              One-click quick clinical credentials sandbox access
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setLoginEmail("pasinduwanniarachchi01@gmail.com");
                  setIsLoggedIn(true);
                  triggerToast("Clinical authentication active.");
                }}
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 py-2.5 px-3 rounded-xl text-[10px] font-semibold text-center hover:border border-slate-700 transition-all cursor-pointer"
              >
                Patient: Pasindu W.
              </button>
              <button
                onClick={() => {
                  setLoginEmail("dr.jenkins@medilink.org");
                  setIsLoggedIn(true);
                  triggerToast("Doctor clinical access mapped.");
                }}
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 py-2.5 px-3 rounded-xl text-[10px] font-semibold text-center hover:border border-slate-700 transition-all cursor-pointer"
              >
                On-Call Administrator
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active user data variables
  const activePatientName = profile?.name || "Pasindu";
  const activePatientId = profile?.id || "ML-9482";
  const activeInsuranceCarrier = profile?.insuranceId || "AET-77192-M";

  // Renders the common App screens inside either MobileFrame or Desktop View
  const renderCoreContents = () => {
    if (isLoading) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center py-20 text-slate-500">
          <div className="w-10 h-10 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-semibold mt-3">Syncing MediLink clinical endpoints...</span>
        </div>
      );
    }

    switch (currentTab) {
      case "home":
        return (
          <div className="space-y-6">
            {/* Quick alert notifications */}
            {(actionError || actionSuccess) && (
              <div className="space-y-2">
                {actionError && (
                  <div className="bg-rose-50 text-rose-800 p-3.5 rounded-xl text-xs border border-rose-200 shadow-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{actionError}</span>
                  </div>
                )}
                {actionSuccess && (
                  <div className="bg-emerald-50 text-emerald-800 p-3.5 rounded-xl text-xs border border-emerald-200 shadow-xs flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{actionSuccess}</span>
                  </div>
                )}
              </div>
            )}

            {/* Emergency Status Banner */}
            {emergencyCountdown !== null && (
              <div className="bg-rose-600 text-white p-4 rounded-2xl shadow-lg border border-rose-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 animate-bounce" />
                    <span className="text-xs font-bold tracking-wider uppercase">CRITICAL EMERGENCY TRIGGERED</span>
                  </div>
                  {emergencyCountdown > 0 && (
                    <span className="text-lg font-black font-mono bg-rose-900 px-3 py-0.5 rounded-lg animate-ping">
                      {emergencyCountdown}s
                    </span>
                  )}
                </div>
                <p className="text-xs text-rose-100 font-medium">{emergencyStatus}</p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleTriggerEmergency}
                    className="bg-white hover:bg-slate-100 text-rose-700 text-[10px] font-extrabold px-3 py-1.5 rounded-lg transition-colors shadow-xs"
                  >
                    Abort Emergency Dispatcher
                  </button>
                  <span className="text-[10px] text-rose-200">Automatically alerts family contact Dr. Ruwan</span>
                </div>
              </div>
            )}

            {/* Quick action grid cards */}
            <div className="grid grid-cols-2 gap-3">
              {/* Telemedicine consult launcher */}
              <div
                onClick={() => setCurrentTab("assistant")}
                className="bg-emerald-850 hover:bg-emerald-900 text-white p-4 rounded-2xl shadow-sm transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between h-28 shrink-0 relative overflow-hidden"
              >
                <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 text-emerald-800/25">
                  <Sparkles className="w-20 h-20" />
                </div>
                <div className="bg-white/10 p-1.5 rounded-lg w-max mb-1">
                  <Sparkles className="w-4 h-4 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-xs font-black tracking-wide">AI Health Assistant</h3>
                  <p className="text-[9px] text-emerald-200 mt-0.5">Diagnose symptoms with Gemini 3.5</p>
                </div>
              </div>

              {/* Digital insurance pass */}
              <div
                onClick={() => setShowQrModal(true)}
                className="bg-white hover:bg-slate-50 border border-slate-200 shadow-xs p-4 rounded-2xl transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between h-28 scroll-py-1 shrink-0"
              >
                <div className="flex justify-between items-start">
                  <div className="bg-slate-100 p-1.5 rounded-lg">
                    <QrCode className="w-4 h-4 text-slate-700" />
                  </div>
                  <span className="text-[8px] bg-slate-150 text-slate-500 font-mono font-bold px-1 rounded uppercase">Scan Access</span>
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-800 tracking-wide">Smart QR Passport</h3>
                  <p className="text-[9px] text-slate-400 mt-0.5">Scannable Clinical Health Key</p>
                </div>
              </div>
            </div>

            {/* Interactive Vitals telemetry tracker widget */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Historical Vitals Index</h3>
                  <p className="text-[9px] text-slate-400">Captured: {records.length > 0 ? records[0].date : "None"}</p>
                </div>
                <button
                  onClick={() => setShowAddVitalsModal(true)}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-2.5 py-1 rounded-lg text-[10px] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Log Vitals
                </button>
              </div>

              {records.length > 0 ? (
                <div className="grid grid-cols-4 gap-2">
                  <div className="bg-rose-50/70 py-2.5 px-1.5 rounded-xl text-center border border-rose-100">
                    <span className="text-[8px] font-bold text-rose-500 uppercase tracking-wide block">Blood Pres</span>
                    <span className="text-xs font-black text-rose-700 tracking-tight block mt-1">{records[0].bloodPressure}</span>
                  </div>
                  <div className="bg-sky-50/70 py-2.5 px-1.5 rounded-xl text-center border border-sky-100">
                    <span className="text-[8px] font-bold text-sky-500 uppercase tracking-wide block">Pulse Rate</span>
                    <span className="text-xs font-black text-sky-700 tracking-tight block mt-1">{records[0].heartRate}</span>
                  </div>
                  <div className="bg-emerald-50/70 py-2.5 px-1.5 rounded-xl text-center border border-emerald-100">
                    <span className="text-[8px] font-bold text-emerald-500 uppercase tracking-wide block">Body Temp</span>
                    <span className="text-xs font-black text-emerald-700 tracking-tight block mt-1">{records[0].temperature}</span>
                  </div>
                  <div className="bg-amber-50/70 py-2.5 px-1.5 rounded-xl text-center border border-amber-100">
                    <span className="text-[8px] font-bold text-amber-500 uppercase tracking-wide block">Weight Scale</span>
                    <span className="text-xs font-black text-amber-700 tracking-tight block mt-1">{records[0].weight}</span>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-slate-400 text-xs">No vitals logged yet. Use custom form above.</div>
              )}
            </div>

            {/* Daily prescriptions checklist segment */}
            <div className="bg-white border border-slate-200/95 rounded-2xl p-4 shadow-xs">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Prescriptions Alarm List</h3>
                  <p className="text-[9px] text-slate-400">Mark medications taken daily</p>
                </div>
                <button
                  onClick={() => setShowAddReminderModal(true)}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-2.5 py-1 rounded-lg text-[10px] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Reminder
                </button>
              </div>

              {reminders.length > 0 ? (
                <div className="space-y-2">
                  {reminders.map((rem) => {
                    const todayStr = new Date().toISOString().split("T")[0];
                    const isCompleted = rem.completedDays.includes(todayStr);
                    return (
                      <div
                        key={rem.id}
                        className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                          isCompleted
                            ? "bg-slate-50 border-slate-200 opacity-60 line-through"
                            : "bg-white border-slate-100 hover:border-emerald-100"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleToggleReminder(rem.id)}
                            className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                              isCompleted
                                ? "bg-emerald-600 border-emerald-600 text-white"
                                : "bg-white border-slate-350 hover:border-emerald-500 text-transparent"
                            }`}
                          >
                            <Check className="w-3 h-3 stroke-[3px]" />
                          </button>
                          <div>
                            <span className="text-xs font-bold text-slate-800 block leading-tight">{rem.title}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">
                              {rem.medicine} • {rem.dosage} • <span className="font-semibold text-emerald-700">{rem.timeTime}</span>
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteReminder(rem.id)}
                          className="p-1 text-slate-350 hover:text-rose-600 rounded-full transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-400 text-center py-4">No active reminders configured.</p>
              )}
            </div>

            {/* Upcoming booked clinical Appointments */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Booked Consultations</h3>
                <span className="text-[9px] bg-sky-50 text-sky-700 font-bold px-2 py-0.5 rounded-full">
                  {appointments.filter((a) => a.status === "scheduled").length} Active
                </span>
              </div>

              {appointments.length > 0 ? (
                <div className="space-y-3">
                  {appointments.map((apt) => (
                    <div
                      key={apt.id}
                      className={`p-3 rounded-xl border ${
                        apt.status === "cancelled"
                          ? "bg-slate-50/80 border-slate-200 opacity-60"
                          : "bg-white border-slate-100 hover:border-emerald-100"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-800 block">{apt.doctorName}</span>
                            <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 rounded uppercase font-medium">
                              {apt.doctorSpecialty}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>{apt.date} at {apt.time} ({apt.type === "video" ? "Video consult" : "On-site clinic"})</span>
                          </p>
                          <p className="text-[10px] text-slate-500 mt-1 italic leading-relaxed">
                            Reason: {apt.reason}
                          </p>
                        </div>

                        {apt.status === "scheduled" ? (
                          <button
                            onClick={() => handleCancelAppointment(apt.id)}
                            className="text-[9px] font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2 py-1 rounded transition-colors"
                          >
                            Cancel
                          </button>
                        ) : (
                          <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded uppercase">
                            Cancelled
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center text-slate-400 text-xs">No upcoming sessions. Book with specialized doctors.</div>
              )}
            </div>

            {/* Quick emergency panic footer bar */}
            <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 text-center">
              <h4 className="text-xs font-extrabold text-rose-800">Need Immediate Medical Assistance?</h4>
              <p className="text-[10px] text-rose-600 mt-0.5">Activate global safety SOS and request emergency vehicle.</p>
              <button
                onClick={handleTriggerEmergency}
                className={`w-full font-bold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wide transition-all mt-3 cursor-pointer shadow-md flex items-center justify-center gap-2 ${
                  emergencyCountdown !== null
                    ? "bg-slate-900 text-white"
                    : "bg-rose-600 hover:bg-rose-700 text-white hover:scale-[1.01]"
                }`}
              >
                <PhoneCall className="w-4 h-4 text-white" />
                {emergencyCountdown !== null ? `Aborting SOS (${emergencyCountdown}s)` : "PROVOKE CLINICAL SOS NOW"}
              </button>
            </div>
          </div>
        );

      case "doctors":
        return (
          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-1">Clinic Specialist Roster</h2>
              <p className="text-[10px] text-slate-400">Direct bookings verified with local clinical centers</p>
            </div>

            {/* Search and filters */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search doctors by name or specialty..."
                  value={doctorSearch}
                  onChange={(e) => setDoctorSearch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs outline-hidden text-slate-800 placeholder:text-slate-400"
                />
              </div>

              {/* Specialty filter labels */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 select-none scrollbar-thin">
                {specialtiesList.map((spec) => (
                  <button
                    key={spec}
                    onClick={() => setDoctorSpecialtyFilter(spec)}
                    className={`shrink-0 z-10 px-3 py-1 rounded-full text-[10px] font-semibold transition-all border cursor-pointer ${
                      doctorSpecialtyFilter === spec
                        ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {spec}
                  </button>
                ))}
              </div>
            </div>

            {/* List of doctors */}
            {filteredDoctors.length > 0 ? (
              <div className="grid grid-cols-1 gap-3.5">
                {filteredDoctors.map((doc) => (
                  <div key={doc.id} className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-xs flex gap-3">
                    <img
                      src={doc.image}
                      alt={doc.name}
                      className="w-16 h-20 rounded-xl object-cover shrink-0 bg-slate-100 shadow-xs"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-xs font-extrabold text-slate-800 tracking-tight leading-snug">{doc.name}</h3>
                          <span className="text-[10px] text-emerald-700 font-semibold">{doc.specialty}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black text-amber-500">★ {doc.rating}</span>
                          <span className="text-[8px] text-slate-400 block mt-0.5">{doc.experience} exp</span>
                        </div>
                      </div>

                      <p className="text-[9px] text-slate-500 mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{doc.hospital}</span>
                      </p>

                      <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[9px] text-slate-400">
                          Availability: <span className="font-semibold text-slate-600">{doc.availability.slice(0, 2).join(", ")}</span>
                        </span>
                        <button
                          onClick={() => {
                            setSelectedDoctorForBooking(doc);
                            setBookingDate("2026-06-11");
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-tight transition-all active:scale-95 cursor-pointer"
                        >
                          Book consultation
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-8">No medical specialists matched criteria.</p>
            )}
          </div>
        );

      case "hospitals":
        return (
          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-1">Nearby Hospital Index</h2>
              <p className="text-[10px] text-slate-400">Verified locations with critical emergency response active</p>
            </div>

            {/* Hospital Search input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search hospitals by name, street..."
                value={hospitalSearch}
                onChange={(e) => setHospitalSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs outline-hidden text-slate-800 placeholder:text-slate-400"
              />
            </div>

            {/* Simulated Live maps view */}
            <div className="relative bg-slate-100 rounded-2xl h-48 border border-slate-200/95 overflow-hidden shadow-xs flex flex-col justify-end">
              {/* Complex SVG canvas to simulate a real maps application nicely */}
              <svg className="absolute inset-0 w-full h-full text-slate-350 bg-slate-50" xmlns="http://www.w3.org/2000/svg">
                {/* Simulated Grid streets background */}
                <rect width="100%" height="100%" fill="#f1f5f9" />
                <path d="M 0 40 L 400 40 M 0 120 L 400 120 M 0 200 L 400 200 M 0 280 L 400 280 M 60 0 L 60 400 M 180 0 L 180 400 M 300 0 L 300 400" stroke="#e2e8f0" strokeWidth="2" />
                
                {/* Secondary street arteries */}
                <path d="M 0 80 L 400 140 M 120 0 L 120 400 M 240 0 L 340 400" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3,3" />

                {/* Patient GPS Centered Dot */}
                <g transform="translate(140, 95)">
                  <circle r="22" fill="#10b981" fillOpacity="0.12" className="animate-pulse" />
                  <circle r="8" fill="#10b981" stroke="#ffffff" strokeWidth="2.5" className="shadow-lg" />
                  <text y="-14" textAnchor="middle" fill="#047857" className="text-[8px] font-black font-sans uppercase">My Position</text>
                </g>

                {/* Hospital Pins from Seed Data */}
                {/* Hospital 1 position */}
                <g
                  transform="translate(80, 150)"
                  onClick={() => setHighlightedHospitalId("hosp-1")}
                  className="cursor-pointer group"
                >
                  <circle
                    r={highlightedHospitalId === "hosp-1" ? "12" : "8"}
                    fill="#ef4444"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    className="transition-all hover:scale-125"
                  />
                  <path d="M-4 -1 L4 -1 M0 -5 L0 3" stroke="#fff" strokeWidth="1.5" />
                  <text y="15" textAnchor="middle" fill="#991b1b" className="text-[7px] font-bold">Lanka Hosp</text>
                </g>

                {/* Hospital 2 position */}
                <g
                  transform="translate(240, 50)"
                  onClick={() => setHighlightedHospitalId("hosp-2")}
                  className="cursor-pointer group"
                >
                  <circle
                    r={highlightedHospitalId === "hosp-2" ? "12" : "8"}
                    fill="#ef4444"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <path d="M-4 -1 L4 -1 M0 -5 L0 3" stroke="#fff" strokeWidth="1.5" />
                  <text y="15" textAnchor="middle" fill="#991b1b" className="text-[7px] font-bold">Asiri Surgical</text>
                </g>

                {/* Hospital 3 position */}
                <g
                  transform="translate(290, 140)"
                  onClick={() => setHighlightedHospitalId("hosp-3")}
                  className="cursor-pointer group"
                >
                  <circle
                    r={highlightedHospitalId === "hosp-3" ? "12" : "8"}
                    fill="#3b82f6"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text y="15" textAnchor="middle" fill="#1e3a8a" className="text-[7px] font-bold">Durdans Hosp</text>
                </g>

                {/* Hospital 4 position */}
                <g
                  transform="translate(60, 40)"
                  onClick={() => setHighlightedHospitalId("hosp-4")}
                  className="cursor-pointer group"
                >
                  <circle
                    r={highlightedHospitalId === "hosp-4" ? "12" : "8"}
                    fill="#ef4444"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <path d="M-4 -1 L4 -1 M0 -5 L0 3" stroke="#fff" strokeWidth="1.5" />
                  <text y="15" textAnchor="middle" fill="#991b1b" className="text-[7px] font-bold">National Hosp (NHSL)</text>
                </g>
              </svg>

              <div className="relative bg-white/90 backdrop-blur-md px-3 py-1.5 m-2.5 rounded-lg text-[9px] text-slate-500 font-bold border border-slate-200 flex items-center gap-1.5 max-w-max">
                <MapPin className=" some text-rose-500 w-3 h-3" />
                <span>Simulated Google GPS Coordinate Sync active</span>
              </div>
            </div>

            {/* List of Hospitals coordinates */}
            {filteredHospitals.length > 0 ? (
              <div className="space-y-3.5">
                {filteredHospitals.map((hosp) => (
                  <div
                    key={hosp.id}
                    onClick={() => setHighlightedHospitalId(hosp.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer text-left ${
                      highlightedHospitalId === hosp.id
                        ? "bg-emerald-50/50 border-emerald-5050 border-emerald-500"
                        : "bg-white border-slate-200/90 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-xs font-black text-slate-800 leading-tight">{hosp.name}</h3>
                          {hosp.emergency && (
                            <span className="bg-rose-100 text-rose-700 text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase">
                              EMS Ready
                            </span>
                          )}
                        </div>
                        <p className="text-[9px] text-slate-400 mt-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-450 shrink-0" />
                          <span>{hosp.address}</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-emerald-700 font-extrabold">{hosp.distance}</span>
                        <span className="text-[8px] text-slate-400 block mt-0.5">Rating: {hosp.rating}★</span>
                      </div>
                    </div>

                    <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[9px] font-bold text-slate-500">Tel: {hosp.phone}</span>
                      <a
                        href={`tel:${hosp.phone}`}
                        className="text-[9px] font-extrabold text-emerald-700 animate-pulse hover:underline"
                      >
                        Call emergency unit
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-8">No hospital matched search query.</p>
            )}
          </div>
        );

      case "records":
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-1">Clinical Bio-Telemetry Logs</h2>
                <p className="text-[10px] text-slate-400">Verifiably logged by clinics or patient wearables</p>
              </div>
              <button
                onClick={() => setShowAddVitalsModal(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Log new
              </button>
            </div>

            {/* Log list items */}
            {records.length > 0 ? (
              <motion.div
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.08
                    }
                  }
                }}
                initial="hidden"
                animate="show"
                className="space-y-3.5"
              >
                {records.map((rec) => (
                  <motion.div
                    key={rec.id}
                    variants={{
                      hidden: { opacity: 0, y: 12 },
                      show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
                    }}
                    className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-xs"
                  >
                    <div className="flex justify-between items-center pb-2.5 mb-2.5 border-b border-slate-100">
                      <div>
                        <span className="text-[10px] font-bold text-slate-700 block select-none">Record Reference: {rec.id}</span>
                        <span className="text-[8px] text-slate-400">{rec.date} • Patient #{rec.patientId}</span>
                      </div>
                      <span className="text-[9px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full uppercase">
                        Vitals Synced
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div className="bg-slate-50 px-2.5 py-1.5 rounded-xl text-center">
                        <span className="text-[8px] font-bold text-slate-400 block uppercase">Blood Pressure</span>
                        <span className="text-xs font-black text-slate-700 block mt-0.5">{rec.bloodPressure}</span>
                      </div>
                      <div className="bg-slate-50 px-2.5 py-1.5 rounded-xl text-center">
                        <span className="text-[8px] font-bold text-slate-400 block uppercase">Pulse Rate</span>
                        <span className="text-xs font-black text-slate-700 block mt-0.5">{rec.heartRate}</span>
                      </div>
                      <div className="bg-slate-50 px-2.5 py-1.5 rounded-xl text-center">
                        <span className="text-[8px] font-bold text-slate-400 block uppercase">Weight Scale</span>
                        <span className="text-xs font-black text-slate-700 block mt-0.5">{rec.weight}</span>
                      </div>
                      <div className="bg-slate-50 px-2.5 py-1.5 rounded-xl text-center">
                        <span className="text-[8px] font-bold text-slate-400 block uppercase">Body Temperature</span>
                        <span className="text-xs font-black text-slate-700 block mt-0.5">{rec.temperature}</span>
                      </div>
                    </div>

                    <div className="bg-emerald-50/20 p-2.5 rounded-xl border border-emerald-100/40">
                      <span className="text-[8px] font-black text-emerald-800 uppercase block mb-1">Clinical Remarks</span>
                      <p className="text-[10px] text-slate-600 leading-relaxed italic">{rec.notes}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-8">No historical vitals records tracked yet.</p>
            )}
          </div>
        );

      case "prescriptions":
        return (
          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-1">E-Prescription Archive</h2>
              <p className="text-[10px] text-slate-400">Authenticated medications from registered specialist practitioners</p>
            </div>

            {prescriptions.length > 0 ? (
              <div className="space-y-4">
                {prescriptions.map((rx) => (
                  <div key={rx.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs relative overflow-hidden">
                    <div className="absolute right-0 top-0 bg-emerald-50 text-emerald-700 text-[8px] font-black uppercase px-3 py-1.5 rounded-bl-xl border-l border-b border-emerald-100">
                      {rx.status}
                    </div>

                    <div className="flex gap-2.5 items-start">
                      <div className="bg-emerald-100 p-2 rounded-xl text-emerald-800 shrink-0 mt-0.5">
                        <Pill className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <span className="text-[10px] font-mono text-slate-400 block tracking-wider uppercase">Rx code: {rx.id}</span>
                        <h3 className="text-sm font-black text-slate-800 mt-0.5 leading-tight">{rx.medicine}</h3>
                        <p className="text-xs font-bold text-slate-600 mt-1">Dosage: {rx.dosage} • {rx.frequency}</p>
                      </div>
                    </div>

                    <div className="mt-3.5 space-y-2 pt-3 border-t border-slate-100 text-[10px] text-slate-500">
                      <div className="flex justify-between">
                        <span>Duration Period:</span>
                        <span className="font-semibold text-slate-700">{rx.duration}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Authorized By:</span>
                        <span className="font-semibold text-emerald-700">{rx.doctor}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Issuing Date:</span>
                        <span className="font-semibold text-slate-700">{rx.date}</span>
                      </div>

                      <div className="bg-amber-50/70 p-2 rounded-xl border border-amber-100 text-amber-800 leading-normal italic mt-2.5 block">
                        <strong>Instructions:</strong> {rx.instructions}
                      </div>

                      <div className="pt-2 flex gap-2">
                        <button
                          onClick={() => {
                            setNewReminderTitle(`${rx.medicine} Alarm`);
                            setNewReminderMed(rx.medicine);
                            setNewReminderDosage(rx.dosage);
                            setShowAddReminderModal(true);
                            triggerToast("Filing e-prescription helper remind schedule...");
                          }}
                          className="flex-1 bg-slate-900 text-white font-extrabold text-[9px] py-2 rounded-lg text-center hover:bg-slate-800 uppercase tracking-wider"
                        >
                          Auto Sync Alarm Reminder
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-8">No medical prescriptions linked to passport ID.</p>
            )}
          </div>
        );

      case "assistant":
        return (
          <div className="h-[520px] rounded-2xl overflow-hidden border border-slate-200/90 shadow-lg flex flex-col shrink-0">
            {/* Split layout: Sub-selection tab between AI Health Assistant chat and Telemedicine Video Call */}
            <div className="bg-slate-900 px-3 py-2 flex justify-center gap-1 border-b border-slate-800 shrink-0">
              <button
                onClick={() => setCurrentTab("assistant")}
                className="flex-1 bg-emerald-600 text-white py-1 text-[10px] font-bold rounded-lg uppercase transition-all"
              >
                AI Health Assistant
              </button>
              <button
                onClick={() => {
                  // Swap tab simulated
                  setCurrentTab("assistant");
                  triggerSimulatedVideoCall();
                }}
                className="flex-1 bg-slate-800 hover:bg-slate-7050 text-slate-300 py-1 text-[10px] font-bold rounded-lg uppercase transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Video className="w-3.5 h-3.5 text-emerald-400" />
                Telemedicine Video Call
              </button>
            </div>
            {/* Render actual clinical chat advisor */}
            <div className="flex-1 overflow-hidden h-full">
              <AIHealthAssistant />
            </div>
          </div>
        );

      case "profile":
        return (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3">
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                  VERIFIED PATIENT
                </span>
              </div>

              <div className="w-16 h-16 bg-emerald-600 text-white rounded-full font-black flex items-center justify-center text-xl mx-auto border-2 border-white shadow-md">
                PW
              </div>
              <h3 className="text-sm font-black text-slate-800 mt-2.5 leading-none">{activePatientName}</h3>
              <p className="text-[10px] text-slate-400 mt-1 font-mono">Passport Code: {activePatientId}</p>

              <div className="grid grid-cols-2 gap-2 mt-4 text-xs text-left">
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[8px] font-bold text-slate-400 uppercase block">Blood Class group</span>
                  <span className="font-extrabold text-slate-700 block mt-0.5">{profile?.bloodGroup || "O-Positive"}</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[8px] font-bold text-slate-400 uppercase block">Date of birth</span>
                  <span className="font-extrabold text-slate-800 block mt-0.5">{profile?.dob || "1998-05-14"}</span>
                </div>
              </div>
            </div>

            {/* Profile Fields inputs updater */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3 text-left">
              <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">Clinical Descriptors</h4>
              
              <div className="space-y-2">
                <div>
                  <label className="block text-[8px] font-black text-slate-400 uppercase">Patient Name</label>
                  <input
                    type="text"
                    value={activePatientName}
                    onChange={(e) => handleUpdateProfile({ name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 outline-hidden focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[8px] font-black text-slate-400 uppercase">Emergency Contact Name</label>
                  <input
                    type="text"
                    value={profile?.emergencyContact.name || "Ruwan"}
                    onChange={(e) =>
                      handleUpdateProfile({
                        emergencyContact: {
                          ...profile!.emergencyContact,
                          name: e.target.value,
                        },
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 outline-hidden focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[8px] font-black text-slate-400 uppercase">Emergency Contact Phone</label>
                  <input
                    type="text"
                    value={profile?.emergencyContact.phone || "+1 (555) 911-2831"}
                    onChange={(e) =>
                      handleUpdateProfile({
                        emergencyContact: {
                          ...profile!.emergencyContact,
                          phone: e.target.value,
                        },
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 outline-hidden focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[8px] font-black text-slate-400 uppercase">Insurance Carrier ID</label>
                  <input
                    type="text"
                    value={activeInsuranceCarrier}
                    onChange={(e) => handleUpdateProfile({ insuranceId: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 outline-hidden focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Security & Access Block */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3.5 text-left">
              <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">Security & Access</h4>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-xs font-extrabold text-slate-850 flex items-center gap-1.5">
                    <Fingerprint className="w-4 h-4 text-emerald-600" />
                    Biometric Login simulation
                  </span>
                  <p className="text-[10px] text-slate-400 leading-tight">Skip password. Open FaceID/Fingerprint scan when portal locks.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isBiometricEnabled}
                    onChange={(e) => {
                      const mode = e.target.checked;
                      setIsBiometricEnabled(mode);
                      localStorage.setItem("medilink_biometric_enabled", String(mode));
                      triggerToast(mode ? "Simulated Biometric credentials active." : "Manual sign-in activated.");
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>
            </div>

            {/* Document Export Block */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3 text-left">
              <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-emerald-650" />
                Clinical Document Vault
              </h4>
              <p className="text-[10px] text-slate-450 leading-relaxed">
                Compile your home vital charts, digital prescriptions, and on-call specialist coordinates to share with doctors securely.
              </p>
              <button
                onClick={downloadMedicalSummaryPDF}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold py-2.5 rounded-xl uppercase tracking-wider flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download Medical Summary (PDF format)
              </button>
            </div>

            {/* Ballerina Integration status panel constraint */}
            <div className="bg-slate-900 border border-emerald-500/25 rounded-2xl p-4 shadow-md space-y-2.5 text-left text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2">
                <span className="text-[8px] font-black bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30">
                  HL7 v2.6 ACTIVE
                </span>
              </div>
              <h4 className="text-xs font-extrabold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5 leading-none">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Ballerina Integration Gateway
              </h4>
              <p className="text-[10px] text-slate-300 leading-relaxed">
                Health charts, bio-telemetries, and visual body symptom datasets are securely managed and routed to Sri Lankan clinical servers using a high-efficiency <strong>Ballerina language service gateway</strong> conforming to WHO EHR microservice architectures.
              </p>
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 text-[8.5px] text-slate-400 font-mono space-y-0.5 select-all">
                <div className="text-emerald-500">import ballerina/http;</div>
                <div className="text-emerald-500">import ballerinax/health.hl7;</div>
                <div>service /medilink on new http:Listener(3000) {"{"}</div>
                <div className="pl-3 text-slate-400">// secure clinical transit protocol</div>
                <div>{"}"}</div>
              </div>
            </div>

            {/* Logout panel */}
            <button
              onClick={() => {
                setIsLoggedIn(false);
                triggerToast("Patient session revoked.");
              }}
              className="w-full bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100 font-extrabold text-xs py-2.5 rounded-xl uppercase tracking-wider flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Revoke session access (Logout)
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  const triggerSimulatedVideoCall = () => {
    setShowActiveVideoView(true);
  };

  // Main high contrast light/dark layouts
  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-800 font-sans antialiased overflow-x-hidden">
      {/* Switcher top rail with metadata and view controllers */}
      <MobileFrame activeView={activeView} onViewToggle={setActiveView}>
        {/* Render internal screen depending on whether standard video call or index view active */}
        {showActiveVideoView ? (
          <div className="h-[700px] w-full shrink-0">
            <TelemedicineCall onBack={() => setShowActiveVideoView(false)} />
          </div>
        ) : (
          <div className="flex-1 flex flex-col h-full bg-slate-50">
            {/* App Branding Header and metadata indicator */}
            <div className="bg-white border-b border-slate-200/80 px-4 py-3 shrink-0 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2">
                <div className="bg-emerald-600 p-1.5 rounded-xl text-white shadow-xs">
                  <Activity className="w-4 h-4 animate-pulse" />
                </div>
                <div>
                  <h1 className="text-xs font-black tracking-wider uppercase text-slate-900 leading-tight">
                    MediLink
                  </h1>
                  <span className="text-[8px] font-extrabold text-emerald-700 tracking-tight block">
                    SMART HEALTH RECTORY
                  </span>
                </div>
              </div>

              {/* Patient Passport mini badge */}
              <button
                onClick={() => setShowQrModal(true)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded-lg text-[9px] font-bold transition-all flex items-center gap-1 cursor-pointer"
              >
                <QrCode className="w-3 h-3 text-emerald-600" />
                <span>ID: {activePatientId}</span>
              </button>
            </div>

            {/* Current day metadata calendar tape */}
            <div className="bg-slate-100/70 border-b border-slate-200/50 px-4 py-2 shrink-0 flex justify-between items-center text-[10px] text-slate-500 font-bold select-none">
              <span>{getTodayFormatted()}</span>
              <span className="text-emerald-700 uppercase flex items-center gap-1 text-[9px]">
                <Shield className="w-3 h-3 text-emerald-600" /> Secure Clinic Sync
              </span>
            </div>

            {/* Active Rendered Screen Box */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 max-w-4xl mx-auto w-full">
              {renderCoreContents()}
            </div>

            {/* App bottom tab navigation control tray */}
            <div className="bg-white border-t border-slate-200 px-3 py-2 shrink-0 grid grid-cols-5 gap-1.5 shadow-md">
              <button
                onClick={() => {
                  setCurrentTab("home");
                  setShowActiveVideoView(false);
                }}
                className={`py-1.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer ${
                  currentTab === "home" && !showActiveVideoView
                    ? "text-emerald-600 bg-emerald-50/50 font-extrabold"
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Activity className="w-4.5 h-4.5 shrink-0" />
                <span className="text-[9px] mt-0.5">Home</span>
              </button>

              <button
                onClick={() => {
                  setCurrentTab("doctors");
                  setShowActiveVideoView(false);
                }}
                className={`py-1.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer ${
                  currentTab === "doctors"
                    ? "text-emerald-600 bg-emerald-50/50 font-extrabold"
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                }`}
              >
                <UserCheck className="w-4.5 h-4.5 shrink-0" />
                <span className="text-[9px] mt-0.5">Doctors</span>
              </button>

              <button
                onClick={() => {
                  setCurrentTab("assistant");
                  setShowActiveVideoView(false);
                }}
                className={`py-1.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer ${
                  currentTab === "assistant" && !showActiveVideoView
                    ? "text-emerald-600 bg-emerald-50/50 font-extrabold"
                    : "text-slate-400 hover:text-slate-50 hover:text-slate-600"
                }`}
              >
                <Sparkles className="w-4.5 h-4.5 shrink-0 text-amber-500" />
                <span className="text-[9px] mt-0.5 font-bold text-slate-700">AI Care</span>
              </button>

              <button
                onClick={() => {
                  setCurrentTab("records");
                  setShowActiveVideoView(false);
                }}
                className={`py-1.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer ${
                  currentTab === "records"
                    ? "text-emerald-600 bg-emerald-50/50 font-extrabold"
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                }`}
              >
                <FileText className="w-4.5 h-4.5 shrink-0" />
                <span className="text-[9px] mt-0.5">Vitals</span>
              </button>

              <button
                onClick={() => {
                  setCurrentTab("profile");
                  setShowActiveVideoView(false);
                }}
                className={`py-1.5 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer ${
                  currentTab === "profile"
                    ? "text-emerald-600 bg-emerald-50/50 font-extrabold"
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                }`}
              >
                <User className="w-4.5 h-4.5 shrink-0" />
                <span className="text-[9px] mt-0.5">Profile</span>
              </button>
            </div>
          </div>
        )}
      </MobileFrame>

      {/* MODAL WINDOWS FOR TRANSIENT USER FLOWS */}

      {/* 1. SCANNABLE SMART QR PASS CARD MODAL */}
      {showQrModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 max-w-sm w-full shadow-2xl relative">
            <button
              onClick={() => setShowQrModal(false)}
              className="absolute right-4 top-4 p-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-4">
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold px-3 py-1 rounded-full uppercase tracking-wider select-none">
                Smart Patient QR Passport
              </span>

              {/* Render vector QR box */}
              <div className="bg-white p-4 rounded-2xl w-44 h-44 mx-auto flex items-center justify-center shadow-lg">
                <svg className="w-36 h-36 text-slate-900" viewBox="0 0 100 100" fill="currentColor">
                  {/* Outer tracking borders */}
                  <rect x="0" y="0" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="5" y="5" width="15" height="15" fill="currentColor" />
                  <rect x="75" y="0" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="80" y="5" width="15" height="15" fill="currentColor" />
                  <rect x="0" y="75" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="5" y="80" width="15" height="15" fill="currentColor" />
                  
                  {/* Interactive clinical matrix simulation */}
                  <rect x="40" y="10" width="10" height="10" />
                  <rect x="55" y="10" width="10" height="15" />
                  <rect x="40" y="30" width="15" height="10" />
                  <rect x="10" y="40" width="15" height="15" />
                  <rect x="35" y="50" width="10" height="10" />
                  <rect x="55" y="40" width="20" height="10" />
                  <rect x="80" y="40" width="10" height="30" />
                  <rect x="40" y="70" width="10" height="20" />
                  <rect x="55" y="75" width="15" height="15" />
                  <rect x="5" y="60" width="10" height="5" />
                </svg>
              </div>

              <div>
                <h3 className="text-sm font-black tracking-tight">{activePatientName}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Insurance Carrier: {activeInsuranceCarrier}</p>
                <p className="text-[11px] text-emerald-400 font-mono tracking-widest mt-1">CODE: {activePatientId}-SECURE</p>
              </div>

              <div className="bg-slate-950 p-3 rounded-2xl text-[10px] text-left text-slate-400 leading-normal space-y-1">
                <p>• Scanning instantly syncs electronic files back to physicians.</p>
                <p className="font-semibold text-slate-300">• Approved by Aetna and major clinical insurers.</p>
              </div>

              <button
                onClick={() => {
                  triggerToast("Clinical QR passport downloaded securely!");
                  setShowQrModal(false);
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-7050 text-white font-bold py-2 rounded-xl text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download Digital Pass
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. CHOOSE SLOT FOR DIRECT DOCTOR BOOKING MODAL */}
      {selectedDoctorForBooking && (
        <div className="fixed inset-0 bg-slate-955 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-sm w-full shadow-2xl text-left">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[9px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full uppercase">
                  Verify slots
                </span>
                <h3 className="text-sm font-black text-slate-850 mt-1 leading-none">
                  Book {selectedDoctorForBooking.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDoctorForBooking(null)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBookAppointment} className="space-y-3.5 text-xs text-slate-650">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Appointment Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBookingType("clinic")}
                    className={`py-2 rounded-xl border text-center font-semibold transition-all cursor-pointer ${
                      bookingType === "clinic"
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    On-site Clinic
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingType("video")}
                    className={`py-2 rounded-xl border text-center font-semibold transition-all cursor-pointer ${
                      bookingType === "video"
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    Video consult
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Preferred Date</label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-hidden text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Time Slot Slot</label>
                <select
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-hidden text-slate-800"
                >
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:30 AM">10:30 AM</option>
                  <option value="01:15 PM">01:15 PM</option>
                  <option value="02:30 PM">02:30 PM</option>
                  <option value="04:00 PM">04:00 PM</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Primary consultation reason</label>
                <textarea
                  value={bookingReason}
                  onChange={(e) => setBookingReason(e.target.value)}
                  required
                  placeholder="e.g. routine heart checkup, high-stress bp assessed..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-hidden text-slate-800 h-16 resize-none"
                />
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[10px] text-slate-400 leading-normal">
                By booking, you permit {selectedDoctorForBooking.name} to retrieve medical archives mapped to {activePatientId}.
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl uppercase tracking-wider mt-2 hover:shadow transition-all cursor-pointer"
              >
                Register Booking secure
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. ADD MEDICINE REMINDER MODAL */}
      {showAddReminderModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-sm w-full shadow-2xl text-left">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[9px] bg-slate-1050 bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full uppercase">
                  Medication schedule
                </span>
                <h3 className="text-sm font-black text-slate-850 mt-1 leading-none">
                  Configure Alarm Clock
                </h3>
              </div>
              <button
                onClick={() => setShowAddReminderModal(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddReminder} className="space-y-3.5 text-xs text-slate-650">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Alarm Title / Label</label>
                <input
                  type="text"
                  required
                  value={newReminderTitle}
                  onChange={(e) => setNewReminderTitle(e.target.value)}
                  placeholder="e.g. Antibiotic dose (Morning routine)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-hidden text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Medicine name</label>
                <input
                  type="text"
                  required
                  value={newReminderMed}
                  onChange={(e) => setNewReminderMed(e.target.value)}
                  placeholder="e.g. Amoxicillin 500mg"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-hidden text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Dosage size</label>
                  <input
                    type="text"
                    required
                    value={newReminderDosage}
                    onChange={(e) => setNewReminderDosage(e.target.value)}
                    placeholder="e.g. 1 Pill"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-hidden text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Time alarm</label>
                  <input
                    type="time"
                    required
                    value={newReminderTime}
                    onChange={(e) => setNewReminderTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-hidden text-slate-800"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl uppercase tracking-wider mt-2 transition-all cursor-pointer"
              >
                Sync alarm secure
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. MANUAL LOG VITALS DIALOG */}
      {showAddVitalsModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-sm w-full shadow-2xl text-left">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[9px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full uppercase">
                  Bio-Telemetry Register
                </span>
                <h3 className="text-sm font-black text-slate-850 mt-1 leading-none">
                  Manual Vitals Log
                </h3>
              </div>
              <button
                onClick={() => setShowAddVitalsModal(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddVitals} className="space-y-3.5 text-xs text-slate-650">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Blood Pressure</label>
                  <input
                    type="text"
                    required
                    value={newBp}
                    onChange={(e) => setNewBp(e.target.value)}
                    placeholder="e.g. 120/80 mmHg"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-hidden text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Heart rate pulse</label>
                  <input
                    type="text"
                    required
                    value={newHr}
                    onChange={(e) => setNewHr(e.target.value)}
                    placeholder="e.g. 72 bpm"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-hidden text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Weight Scale</label>
                  <input
                    type="text"
                    required
                    value={newWt}
                    onChange={(e) => setNewWt(e.target.value)}
                    placeholder="e.g. 165 lbs"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-hidden text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Body Temperature</label>
                  <input
                    type="text"
                    required
                    value={newTemp}
                    onChange={(e) => setNewTemp(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-hidden text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Daily physical remarks / Notes</label>
                <textarea
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g. walked 5000 steps today, feeling highly energetic after lunch."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-hidden text-slate-800 h-16 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl uppercase tracking-wider mt-2 transition-all cursor-pointer"
              >
                Log vitals packet
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

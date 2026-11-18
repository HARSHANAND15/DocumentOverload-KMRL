import { KMRLDocument, KMRLDepartment, ProcessingMode, KMRLDocumentStatus } from "../types";

const STORAGE_KEY = "kmrl_documents_v2";
const NOTIFICATIONS_KEY = "kmrl_notifications_v2";

export interface KMRLNotification {
  id: string;
  documentId: string;
  title: string;
  message: string;
  department: string;
  timestamp: string;
  read: boolean;
  type: "status_change" | "solution_approved" | "new_upload";
}

const SEED_DOCUMENTS: KMRLDocument[] = [
  {
    id: "KMRL-DOC-2026-001",
    title: "Rolling Stock Brake Caliper Thermal Anomaly",
    originalFileName: "Rolling_Stock_Brake_Caliper_Thermal_Spike.pdf",
    fileType: "application/pdf",
    fileSizeKb: 3420,
    detectedDepartment: "Maintenance",
    assignedDepartment: "Maintenance",
    mode: "AUTO",
    status: "Pending",
    confidenceScore: 0.97,
    uploader: {
      name: "Priya Nair",
      email: "priya.nair@kmrl.co.in",
      role: "employee",
      department: "Muttom Depot Rolling Stock",
    },
    aiAnalysis: {
      severity: "High",
      confidenceScore: 0.97,
      problemStatement:
        "Telemetric thermal sensors on Trainset TS-04 (Coach MC-2) detected sustained brake caliper temperatures exceeding 148°C during decelerations at Kalamassery & Cusat stations, indicating brake pad dragging or hydraulic actuator pressure retention.",
      suggestedSolution:
        "1. Withdraw Trainset TS-04 to Muttom Depot Bay 3 at end of evening traffic.\n2. Bleed secondary pneumatic brake release valve and inspect caliper guide pins.\n3. Replace carbon-composite friction pad set on Axle-2.\n4. Perform high-speed static roller rig test before clearing for morning revenue service.",
      summary:
        "Technical inspection log regarding intermittent thermal spikes in coach MC-2 brake assembly on 11 Sep 2026. Sensor logs show friction temperature reaching 148°C versus normal baseline of 85°C.",
      keyPoints: [
        "Trainset TS-04 Coach MC-2 affected",
        "Temperature reached 148°C (Normal: 85°C)",
        "Potential safety risk of wheel flat spots",
      ],
    },
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: "KMRL-DOC-2026-002",
    title: "33kV Traction Substation Transformer Gas Analysis",
    originalFileName: "Traction_Substation_Transformer_Oil_Analysis.pdf",
    fileType: "application/pdf",
    fileSizeKb: 2180,
    detectedDepartment: "Engineering",
    assignedDepartment: "Engineering",
    mode: "AUTO",
    status: "Resolved",
    confidenceScore: 0.99,
    uploader: {
      name: "Dinesh Varma",
      email: "dinesh.varma@kmrl.co.in",
      role: "employee",
      department: "Traction & Electrical Power",
    },
    aiAnalysis: {
      severity: "Critical",
      confidenceScore: 0.99,
      problemStatement:
        "Dissolved Gas Analysis (DGA) for 33kV auxiliary transformer TR-02 at Aluva Substation indicated elevated concentrations of Acetylene (C2H2 at 14.2 ppm) and Ethylene, symptomatic of recurring low-energy electrical discharge within the tertiary winding.",
      suggestedSolution:
        "Immediately shift electrical traction feed to redundancy Bus-B, de-energize TR-02, perform chromatographic oil filtration, and conduct Sweep Frequency Response Analysis (SFRA) to verify core mechanical integrity.",
      summary:
        "Routine quarterly chromatography report on transformer oil insulation across northern corridor substations.",
    },
    adminResolution: {
      approvedSolution:
        "Approved AI suggested action. Feed transferred to Bus-B redundancy at 02:30 hrs. Electrical maintenance team completed SFRA and oil degasification. Normal operation resumed.",
      approvedBy: "Rajesh Kumar (Chief Operations Admin)",
      approvedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      modeUsed: "AUTO",
      comments: "Critical preventive measure executed without passenger delay.",
    },
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: "KMRL-DOC-2026-003",
    title: "Edapally Platform Screen Door Optical Interlock Delay",
    originalFileName: "Station_PSD_Sensor_Interlock_Report.pdf",
    fileType: "application/pdf",
    fileSizeKb: 1850,
    detectedDepartment: "Signalling & Telecom",
    assignedDepartment: "Signalling & Telecom",
    mode: "MANUAL",
    status: "Pending",
    confidenceScore: 0.95,
    uploader: {
      name: "P. Menon",
      email: "p.menon@kmrl.co.in",
      role: "employee",
      department: "Station Telecommunication & Signalling",
    },
    aiAnalysis: {
      severity: "Medium",
      confidenceScore: 0.95,
      summary:
        "Detailed incident report: Platform Screen Door (PSD) unit 7 at Edapally Station experienced 8 instances of delayed closure confirmation (dwell time increased by 4.2 seconds). Trackside dust accumulation and lens smudge on infrared optical safety curtain observed during passenger boarding.",
      problemStatement:
        "Infrared barrier sensor obstruction in PSD gate #7 causing train departure interlocking interlock lag.",
      suggestedSolution:
        "Clean optical curtain emitter and receiver lenses with isopropyl alcohol, re-calibrate transmitter sensitivity threshold to 85%, and inspect optical alignment brackets.",
    },
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
  },
  {
    id: "KMRL-DOC-2026-004",
    title: "Night Overhaul Technical Staff Shift Rostering Grievance",
    originalFileName: "HR_Muttom_Overhaul_Staff_Roster_Grievance.pdf",
    fileType: "application/pdf",
    fileSizeKb: 920,
    detectedDepartment: "HR",
    assignedDepartment: "HR",
    mode: "MANUAL",
    status: "Resolved",
    confidenceScore: 0.96,
    uploader: {
      name: "Liju George",
      email: "liju.george@kmrl.co.in",
      role: "employee",
      department: "Human Resources & Industrial Relations",
    },
    aiAnalysis: {
      severity: "Low",
      confidenceScore: 0.96,
      summary:
        "Formal representation on behalf of 16 junior technicians regarding consecutive night shifts scheduled during monsoon preventive maintenance cycles, citing KMRL shift rotation norms Section 14.B.",
    },
    adminResolution: {
      approvedSolution:
        "Reviewed and resolved with Depot Manager: Shift roster restructured into 3-shift rotational cycles. Max consecutive night shifts capped at 3 per technician. Night shift compensatory rest allowances credited in current pay cycle.",
      approvedBy: "Rajesh Kumar (Chief Admin & HR Director)",
      approvedAt: new Date(Date.now() - 3600000 * 36).toISOString(),
      modeUsed: "MANUAL",
      comments: "Grievance mutually closed with union representatives.",
    },
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 36).toISOString(),
  },
  {
    id: "KMRL-DOC-2026-005",
    title: "Palarivattom Turnout Switch Point Throw Vibration",
    originalFileName: "Palarivattom_Turnout_Point_Machine_Vibration.pdf",
    fileType: "application/pdf",
    fileSizeKb: 4120,
    detectedDepartment: "Operations",
    assignedDepartment: "Operations",
    mode: "AUTO",
    status: "Processing",
    confidenceScore: 0.94,
    uploader: {
      name: "Suresh Nair",
      email: "suresh.nair@kmrl.co.in",
      role: "employee",
      department: "Track & Permanent Way",
    },
    aiAnalysis: {
      severity: "High",
      confidenceScore: 0.94,
      problemStatement:
        "Point Machine switch 104A at Palarivattom cross-over junction recorded mechanical throw resistance exceeding 3.1 kN (Standard limit: 1.8 kN), accompanied by 12Hz low-frequency vibration during route setting for downline trains.",
      suggestedSolution:
        "1. Dispatch Track Inspection Patrol to inspect slide chair lubrication and debris ingress.\n2. Check gearbox backlash and test motor operating current during manual hand-crank throw.\n3. Verify switch rail toe opening clearance (standard 115mm ± 2mm).",
      summary:
        "Condition monitoring alert for Palarivattom main turnouts indicating elevated mechanical friction after continuous monsoon rainfall.",
    },
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
  {
    id: "KMRL-DOC-2026-006",
    title: "JLN Stadium UPS Room Clean Agent Cylinder Pressure Drop",
    originalFileName: "Safety_FM200_Clean_Agent_Audit.pdf",
    fileType: "application/pdf",
    fileSizeKb: 1450,
    detectedDepartment: "Safety",
    assignedDepartment: "Safety",
    mode: "AUTO",
    status: "Pending",
    confidenceScore: 0.98,
    uploader: {
      name: "Priya Nair",
      email: "priya.nair@kmrl.co.in",
      role: "employee",
      department: "Fire & Passenger Safety",
    },
    aiAnalysis: {
      severity: "Critical",
      confidenceScore: 0.98,
      problemStatement:
        "Annual fire protection audit identified that the FM-200 clean agent gas storage cylinder bank in JLN Stadium UPS Room #2 dropped from nominal 25 bar to 19.8 bar, violating NFPA 2001 & Metro Fire Safety Norms.",
      suggestedSolution:
        "1. Isolate discharge pilot line and inspect Schroeder valve seal integrity.\n2. Replace pressure transducer and recharge with high-purity dry nitrogen propellant to 25 bar @ 21°C.\n3. Conduct leak bubble test across discharge manifold connections.",
      summary:
        "Mandatory quarterly fire safety audit of electrical equipment rooms across 16 elevated stations.",
    },
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
];

const SEED_NOTIFICATIONS: KMRLNotification[] = [
  {
    id: "NOTIF-01",
    documentId: "KMRL-DOC-2026-002",
    title: "Solution Approved & Closed",
    message: "Admin approved resolution for '33kV Traction Substation Transformer Gas Analysis'.",
    department: "Engineering",
    timestamp: "Yesterday, 02:45 PM",
    read: false,
    type: "solution_approved",
  },
  {
    id: "NOTIF-02",
    documentId: "KMRL-DOC-2026-005",
    title: "Under Processing",
    message: "Operations department has begun review of 'Palarivattom Turnout Switch Point'.",
    department: "Operations",
    timestamp: "Today, 09:15 AM",
    read: false,
    type: "status_change",
  },
  {
    id: "NOTIF-03",
    documentId: "KMRL-DOC-2026-001",
    title: "New AI Routed Document",
    message: "AI automatically scanned and routed 'Rolling Stock Brake Caliper' to Maintenance.",
    department: "Maintenance",
    timestamp: "Today, 10:30 AM",
    read: true,
    type: "new_upload",
  },
];

type Listener = (docs: KMRLDocument[]) => void;
const listeners: Set<Listener> = new Set();

function notifyListeners(docs: KMRLDocument[]) {
  listeners.forEach((fn) => fn(docs));
}

export const documentStore = {
  getDocuments(): KMRLDocument[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DOCUMENTS));
      return SEED_DOCUMENTS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SEED_DOCUMENTS;
    }
  },

  getDocumentById(id: string): KMRLDocument | undefined {
    const docs = this.getDocuments();
    return docs.find((d) => d.id === id);
  },

  addDocument(doc: KMRLDocument): KMRLDocument {
    const docs = this.getDocuments();
    const updated = [doc, ...docs];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    this.addNotification({
      id: `NOTIF-${Date.now()}`,
      documentId: doc.id,
      title: "Document Uploaded & AI Classified",
      message: `File '${doc.title}' scanned and routed to ${doc.detectedDepartment} (${doc.mode} Mode).`,
      department: doc.detectedDepartment,
      timestamp: "Just now",
      read: false,
      type: "new_upload",
    });
    notifyListeners(updated);
    return doc;
  },

  updateDocumentMode(id: string, newMode: ProcessingMode): KMRLDocument | null {
    const docs = this.getDocuments();
    let updatedDoc: KMRLDocument | null = null;
    const updated = docs.map((d) => {
      if (d.id === id) {
        updatedDoc = {
          ...d,
          mode: newMode,
          updatedAt: new Date().toISOString(),
        };
        return updatedDoc;
      }
      return d;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    if (updatedDoc) notifyListeners(updated);
    return updatedDoc;
  },

  resolveDocument(
    id: string,
    solution: string,
    comments?: string,
    approvedBy: string = "Rajesh Kumar (Admin)"
  ): KMRLDocument | null {
    const docs = this.getDocuments();
    let updatedDoc: KMRLDocument | null = null;
    const updated = docs.map((d) => {
      if (d.id === id) {
        updatedDoc = {
          ...d,
          status: "Resolved" as KMRLDocumentStatus,
          updatedAt: new Date().toISOString(),
          adminResolution: {
            approvedSolution: solution,
            approvedBy,
            approvedAt: new Date().toISOString(),
            modeUsed: d.mode,
            comments,
          },
        };
        return updatedDoc;
      }
      return d;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    if (updatedDoc) {
      this.addNotification({
        id: `NOTIF-${Date.now()}`,
        documentId: id,
        title: "Solution Approved & Finalized",
        message: `Admin finalized solution for '${(updatedDoc as KMRLDocument).title}'. Status is now Resolved.`,
        department: (updatedDoc as KMRLDocument).assignedDepartment,
        timestamp: "Just now",
        read: false,
        type: "solution_approved",
      });
      notifyListeners(updated);
    }
    return updatedDoc;
  },

  updateDocumentStatus(id: string, status: KMRLDocumentStatus): KMRLDocument | null {
    const docs = this.getDocuments();
    let updatedDoc: KMRLDocument | null = null;
    const updated = docs.map((d) => {
      if (d.id === id) {
        updatedDoc = { ...d, status, updatedAt: new Date().toISOString() };
        return updatedDoc;
      }
      return d;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    if (updatedDoc) notifyListeners(updated);
    return updatedDoc;
  },

  getDepartmentStats() {
    const docs = this.getDocuments();
    const departments: KMRLDepartment[] = [
      "Maintenance",
      "Engineering",
      "Operations",
      "HR",
      "Safety",
      "Signalling & Telecom",
    ];

    return departments.map((dept) => {
      const deptDocs = docs.filter((d) => d.assignedDepartment === dept);
      return {
        name: dept,
        total: deptDocs.length,
        resolved: deptDocs.filter((d) => d.status === "Resolved").length,
        pending: deptDocs.filter((d) => d.status === "Pending").length,
        processing: deptDocs.filter((d) => d.status === "Processing").length,
      };
    });
  },

  getNotifications(): KMRLNotification[] {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY);
    if (!raw) {
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(SEED_NOTIFICATIONS));
      return SEED_NOTIFICATIONS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SEED_NOTIFICATIONS;
    }
  },

  addNotification(notif: KMRLNotification) {
    const notifs = this.getNotifications();
    const updated = [notif, ...notifs];
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  },

  markNotificationsRead() {
    const notifs = this.getNotifications().map((n) => ({ ...n, read: true }));
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifs));
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
